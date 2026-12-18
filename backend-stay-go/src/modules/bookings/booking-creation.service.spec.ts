import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import {
  BookingCreationService,
  HOURLY_UNAVAILABLE,
  hotelCapacity,
} from './booking-creation.service';
import { CreateBookingDto } from './dto/create-booking.dto';

const dec = (n: number) => new Prisma.Decimal(n);
const future = (days: number) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

function makePrisma(
  overrides: {
    overlapping?: number;
    txErrors?: unknown[];
    activeHolds?: number;
    roomQuantitySum?: number | null;
  } = {},
) {
  const room = {
    id: 10,
    hotelId: 1,
    type: 'Standard',
    price: dec(45000),
    capacity: 2,
    quantity: 1,
  };
  const txErrors = [...(overrides.txErrors ?? [])];
  const created: Record<string, unknown>[] = [];
  const tx = {
    room: {
      findUnique: jest.fn().mockResolvedValue({ quantity: room.quantity }),
      aggregate: jest
        .fn()
        .mockResolvedValue({ _sum: { quantity: overrides.roomQuantitySum ?? null } }),
    },
    booking: {
      count: jest.fn().mockResolvedValue(overrides.overlapping ?? 0),
      create: jest.fn().mockImplementation(({ data }) => {
        const row = {
          id: 1,
          ...data,
          cancelledAt: null,
          createdAt: new Date(),
          hotel: { id: 1, name: 'Hotel Presidente', location: 'Luanda', imageUrl: 'x' },
          room: { id: 10, type: 'Standard', price: dec(45000), capacity: 2 },
          reviews: [],
        };
        created.push(row);
        return Promise.resolve(row);
      }),
    },
  };
  const prisma = {
    hotel: {
      findUnique: jest
        .fn()
        .mockImplementation(({ where }) =>
          Promise.resolve(
            where.id === 1
              ? { id: 1, pensaoHourlyPrices: [{ duration: 4, price: dec(25000) }] }
              : null,
          ),
        ),
    },
    room: {
      findUnique: jest
        .fn()
        .mockImplementation(({ where }) =>
          Promise.resolve(
            where.id === 10 ? room : where.id === 99 ? { ...room, id: 99, hotelId: 2 } : null,
          ),
        ),
    },
    user: {
      findUnique: jest.fn().mockResolvedValue({ name: 'Ana', email: 'ana@x.ao', phone: null }),
    },
    booking: { count: jest.fn().mockResolvedValue(overrides.activeHolds ?? 0) },
    $transaction: jest.fn().mockImplementation((fn: (t: typeof tx) => unknown) => {
      const err = txErrors.shift();
      return err ? Promise.reject(err) : fn(tx);
    }),
  };
  return { prisma: prisma as unknown as typeof prisma & PrismaService, tx, created };
}

const dto = (over: Partial<CreateBookingDto> = {}): CreateBookingDto => ({
  hotelId: 1,
  roomId: 10,
  checkIn: future(2),
  checkOut: future(4),
  guests: 2,
  paymentMethod: 'mobile-money',
  ...over,
});

describe('BookingCreationService', () => {
  it('creates a PENDING/UNPAID booking priced on the server', async () => {
    const { prisma } = makePrisma();
    const service = new BookingCreationService(prisma);
    const { booking } = await service.create(5, dto());
    expect(booking.status).toBe('PENDING');
    expect(booking.paymentStatus).toBe('UNPAID');
    expect(booking.paymentMethod).toBe('mobile-money');
    expect(booking.confirmationCode).toMatch(/^SG-[A-HJ-NP-Z2-9]{6}$/);
    expect(booking.pricing).toEqual({
      subtotal: 90000,
      serviceFee: 15,
      tax: 7200,
      total: 97215,
      currency: 'AOA',
    });
    expect(booking.guestDetails).toEqual({ name: 'Ana', email: 'ana@x.ao', phone: null });
    expect(prisma.$transaction.mock.calls[0][1]).toEqual({ isolationLevel: 'Serializable' });
  });

  it('validates hotel, room ownership, guests and dates', async () => {
    const service = new BookingCreationService(makePrisma().prisma);
    await expect(service.validate(dto({ hotelId: 2 }))).rejects.toBeInstanceOf(NotFoundException);
    await expect(service.validate(dto({ roomId: 99 }))).rejects.toBeInstanceOf(BadRequestException);
    await expect(service.validate(dto({ roomId: undefined }))).rejects.toBeInstanceOf(
      BadRequestException,
    );
    await expect(service.validate(dto({ guests: 3 }))).rejects.toThrow('no máximo 2');
    await expect(service.validate(dto({ checkIn: '2020-01-01' }))).rejects.toThrow('passado');
    await expect(service.validate(dto({ checkOut: future(1) }))).rejects.toThrow('check-out');
    await expect(service.validate(dto({ checkOut: future(40) }))).rejects.toThrow('30 noites');
  });

  it('accepts a pensão hourly booking without room', async () => {
    const service = new BookingCreationService(makePrisma().prisma);
    const checkIn = new Date(Date.now() + 3600000).toISOString();
    const v = await service.validate(
      dto({ roomId: undefined, checkOut: undefined, hours: 4, checkIn }),
    );
    expect(v.roomId).toBeNull();
    expect(v.quote.subtotal).toBe(25000);
    await expect(service.validate(dto({ roomId: undefined, hours: 3, checkIn }))).rejects.toThrow(
      'horas',
    );
  });

  it('returns 409 when the room is full', async () => {
    const { prisma, tx } = makePrisma({ overlapping: 1 });
    await expect(new BookingCreationService(prisma).create(5, dto())).rejects.toBeInstanceOf(
      ConflictException,
    );
    expect(tx.booking.create).not.toHaveBeenCalled();
  });

  it('retries once on a serialization failure, then 409', async () => {
    const conflict = new Prisma.PrismaClientKnownRequestError('write conflict', {
      code: 'P2034',
      clientVersion: 'x',
    });
    const ok = makePrisma({ txErrors: [conflict] });
    await expect(new BookingCreationService(ok.prisma).create(5, dto())).resolves.toBeDefined();
    expect(ok.prisma.$transaction).toHaveBeenCalledTimes(2);

    const twice = makePrisma({ txErrors: [conflict, conflict] });
    await expect(new BookingCreationService(twice.prisma).create(5, dto())).rejects.toBeInstanceOf(
      ConflictException,
    );
  });

  it('refuses a new booking when the user already holds 3 unpaid ones (429)', async () => {
    const { prisma, tx } = makePrisma({ activeHolds: 3 });
    await expect(new BookingCreationService(prisma).create(5, dto())).rejects.toMatchObject({
      status: 429,
    });
    expect(tx.booking.create).not.toHaveBeenCalled();
  });

  describe('pensão hourly bookings without a room', () => {
    const hourly = () =>
      dto({
        roomId: undefined,
        checkOut: undefined,
        hours: 4,
        checkIn: new Date(Date.now() + 3600000).toISOString(),
      });

    it('capacity is the sum of room quantities, or 1 without rooms', () => {
      expect(hotelCapacity(null)).toBe(1);
      expect(hotelCapacity(0)).toBe(1);
      expect(hotelCapacity(4)).toBe(4);
    });

    it('allows the booking while overlapping hotel bookings < capacity', async () => {
      const { prisma, tx } = makePrisma({ roomQuantitySum: 3, overlapping: 2 });
      await expect(new BookingCreationService(prisma).create(5, hourly())).resolves.toBeDefined();
      expect(tx.room.aggregate).toHaveBeenCalledWith(
        expect.objectContaining({ where: { hotelId: 1 } }),
      );
      expect(tx.booking.count.mock.calls[0][0].where).toMatchObject({ hotelId: 1 });
      expect(tx.booking.count.mock.calls[0][0].where).not.toHaveProperty('roomId');
    });

    it('returns 409 when the hotel is full', async () => {
      const full = makePrisma({ roomQuantitySum: 3, overlapping: 3 });
      await expect(new BookingCreationService(full.prisma).create(5, hourly())).rejects.toThrow(
        HOURLY_UNAVAILABLE,
      );
      expect(full.tx.booking.create).not.toHaveBeenCalled();

      const noRooms = makePrisma({ roomQuantitySum: null, overlapping: 1 });
      await expect(
        new BookingCreationService(noRooms.prisma).create(5, hourly()),
      ).rejects.toBeInstanceOf(ConflictException);
    });
  });
});
