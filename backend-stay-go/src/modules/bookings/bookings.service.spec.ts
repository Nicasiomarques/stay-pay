import { BadGatewayException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { BookingStatus, PaymentStatus, Prisma, UserRole } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { PaymentSettlementService } from '@modules/payments/payment-settlement.service';
import { BookingExpiryService } from './booking-expiry.service';
import { BookingsService } from './bookings.service';

const dec = (n: number) => new Prisma.Decimal(n);

function booking(over: Record<string, unknown> = {}) {
  return {
    id: 1,
    userId: 5,
    hotelId: 1,
    roomId: 10,
    status: BookingStatus.CONFIRMED,
    paymentStatus: PaymentStatus.PAID,
    paymentMethod: 'CARD',
    confirmationCode: 'SG-ABC234',
    checkIn: new Date(Date.now() + 5 * 86400000),
    checkOut: new Date(Date.now() + 7 * 86400000),
    guests: 2,
    guestName: 'Ana',
    guestEmail: 'ana@x.ao',
    guestPhone: null,
    subtotal: dec(90000),
    serviceFee: dec(15),
    tax: dec(7200),
    totalPrice: dec(97215),
    cancelledAt: null,
    cancellationReason: null,
    createdAt: new Date(),
    hotel: { id: 1, name: 'H', location: 'L', imageUrl: 'i' },
    room: { id: 10, type: 'Standard', price: dec(45000), capacity: 2 },
    reviews: [],
    ...over,
  };
}

function setup(row = booking()) {
  let current: Record<string, unknown> = row;
  const tx = {
    booking: {
      updateMany: jest.fn().mockImplementation(({ data }) => {
        current = { ...current, ...data };
        return Promise.resolve({ count: 1 });
      }),
    },
  };
  const prisma = {
    booking: {
      findUnique: jest.fn().mockImplementation(() => Promise.resolve(current)),
      findUniqueOrThrow: jest.fn().mockImplementation(() => Promise.resolve(current)),
    },
    $transaction: jest.fn().mockImplementation((fn: (t: typeof tx) => unknown) => fn(tx)),
  };
  const settlement = {
    refundSucceededPayments: jest.fn().mockResolvedValue([77]),
    markCancelled: jest.fn().mockResolvedValue(undefined),
  };
  const expiry = { sweep: jest.fn().mockResolvedValue({ expired: 0, completed: 0 }) };
  const service = new BookingsService(
    prisma as unknown as PrismaService,
    settlement as unknown as PaymentSettlementService,
    expiry as unknown as BookingExpiryService,
  );
  return { service, settlement, tx };
}

const owner = { id: 5, role: UserRole.USER };

describe('BookingsService.cancel', () => {
  it('cancels a paid booking and refunds it through the provider', async () => {
    const { service, settlement, tx } = setup();
    const res = await service.cancel(1, owner, '  Mudança de planos ');
    expect(settlement.refundSucceededPayments).toHaveBeenCalledWith(1);
    expect(res.booking.cancellationReason).toBe('Mudança de planos');
    expect(settlement.markCancelled).toHaveBeenCalledWith(tx, 1, [77]);
    expect(res.booking.status).toBe('CANCELLED');
    expect(res.booking.paymentStatus).toBe('REFUNDED');
    expect(res.booking.cancelledAt).not.toBeNull();
    expect(res.booking.canCancel).toBe(false);
  });

  it('cancels an unpaid booking without refund', async () => {
    const { service, settlement } = setup(booking({ status: 'PENDING', paymentStatus: 'UNPAID' }));
    const res = await service.cancel(1, owner);
    expect(settlement.refundSucceededPayments).not.toHaveBeenCalled();
    expect(res.booking.paymentStatus).toBe('UNPAID');
    expect(res.booking.cancellationReason).toBeNull();
  });

  it('does not cancel when the refund fails', async () => {
    const { service, settlement, tx } = setup();
    settlement.refundSucceededPayments.mockRejectedValue(new BadGatewayException());
    await expect(service.cancel(1, owner)).rejects.toBeInstanceOf(BadGatewayException);
    expect(tx.booking.updateMany).not.toHaveBeenCalled();
  });

  it('rejects past or completed bookings and strangers', async () => {
    await expect(
      setup(booking({ checkIn: new Date(Date.now() - 86400000) })).service.cancel(1, owner),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      setup(booking({ status: 'COMPLETED' })).service.cancel(1, owner),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(setup().service.cancel(1, { id: 6, role: UserRole.USER })).rejects.toBeInstanceOf(
      ForbiddenException,
    );
    await expect(
      setup().service.cancel(1, { id: 6, role: UserRole.HOTEL_ADMIN, hotelId: 2 }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });
});

describe('BookingsService.updateStatus (CANCELLED)', () => {
  const superuser = { id: 1, role: UserRole.SUPERUSER };

  it('stores the given reason, or a default one', async () => {
    const withReason = setup();
    const res = await withReason.service.updateStatus(
      1,
      { status: BookingStatus.CANCELLED, reason: 'Quarto em manutenção' },
      superuser,
    );
    expect(res.cancellationReason).toBe('Quarto em manutenção');

    const noReason = setup();
    const res2 = await noReason.service.updateStatus(
      1,
      { status: BookingStatus.CANCELLED },
      superuser,
    );
    expect(res2.cancellationReason).toBe('Cancelada pelo hotel');
  });
});
