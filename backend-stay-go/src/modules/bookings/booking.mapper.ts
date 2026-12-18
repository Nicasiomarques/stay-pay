import { BookingStatus, PaymentMethod, PaymentStatus, Prisma } from '@generated/prisma/client';
import { PRICING } from './pricing';

export type ApiPaymentMethod = 'card' | 'mobile-money';

export const BOOKING_INCLUDE = {
  hotel: { select: { id: true, name: true, location: true, imageUrl: true } },
  room: { select: { id: true, type: true, price: true, capacity: true } },
  reviews: { select: { id: true } },
} satisfies Prisma.BookingInclude;

export type BookingWithRelations = Prisma.BookingGetPayload<{ include: typeof BOOKING_INCLUDE }>;

export interface BookingDTO {
  id: number;
  confirmationCode: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: ApiPaymentMethod | null;
  hotel: { id: number; name: string; location: string; imageUrl: string };
  room: { id: number; type: string; price: number; capacity: number } | null;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestDetails: { name: string; email: string; phone: string | null };
  pricing: { subtotal: number; serviceFee: number; tax: number; total: number; currency: 'AOA' };
  canCancel: boolean;
  canReview: boolean;
  cancelledAt: string | null;
  cancellationReason: string | null;
  createdAt: string;
}

export interface BookingListItemDTO {
  id: number;
  confirmationCode: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  hotelId: number;
  hotel: string;
  location: string;
  image: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  total: number;
  canCancel: boolean;
  canReview: boolean;
  createdAt: string;
}

export function toNumber(value: Prisma.Decimal | number | string | null | undefined): number {
  if (value === null || value === undefined) return 0;
  return typeof value === 'number' ? value : Number(value.toString());
}

export function toApiPaymentMethod(
  method: PaymentMethod | null | undefined,
): ApiPaymentMethod | null {
  if (!method) return null;
  return method === PaymentMethod.CARD ? 'card' : 'mobile-money';
}

export function fromApiPaymentMethod(method: ApiPaymentMethod): PaymentMethod {
  return method === 'card' ? PaymentMethod.CARD : PaymentMethod.MOBILE_MONEY;
}

type FlagSource = Pick<BookingWithRelations, 'status' | 'checkIn'> & {
  reviews?: Array<{ id: number }>;
};

export function canCancelBooking(booking: FlagSource, now: Date = new Date()): boolean {
  const active =
    booking.status === BookingStatus.PENDING || booking.status === BookingStatus.CONFIRMED;
  return active && booking.checkIn.getTime() > now.getTime();
}

export function canReviewBooking(booking: FlagSource): boolean {
  return booking.status === BookingStatus.COMPLETED && (booking.reviews?.length ?? 0) === 0;
}

export function toBookingDTO(booking: BookingWithRelations, now: Date = new Date()): BookingDTO {
  return {
    id: booking.id,
    confirmationCode: booking.confirmationCode ?? `SG-${booking.id}`,
    status: booking.status,
    paymentStatus: booking.paymentStatus,
    paymentMethod: toApiPaymentMethod(booking.paymentMethod),
    hotel: {
      id: booking.hotel.id,
      name: booking.hotel.name,
      location: booking.hotel.location,
      imageUrl: booking.hotel.imageUrl,
    },
    room: booking.room
      ? {
          id: booking.room.id,
          type: booking.room.type,
          price: toNumber(booking.room.price),
          capacity: booking.room.capacity,
        }
      : null,
    checkIn: booking.checkIn.toISOString(),
    checkOut: booking.checkOut.toISOString(),
    guests: booking.guests,
    guestDetails: {
      name: booking.guestName ?? '',
      email: booking.guestEmail ?? '',
      phone: booking.guestPhone ?? null,
    },
    pricing: {
      subtotal: toNumber(booking.subtotal),
      serviceFee: toNumber(booking.serviceFee),
      tax: toNumber(booking.tax),
      total: toNumber(booking.totalPrice),
      currency: PRICING.CURRENCY,
    },
    canCancel: canCancelBooking(booking, now),
    canReview: canReviewBooking(booking),
    cancelledAt: booking.cancelledAt ? booking.cancelledAt.toISOString() : null,
    cancellationReason: booking.cancellationReason ?? null,
    createdAt: booking.createdAt.toISOString(),
  };
}

export function toBookingListItemDTO(
  booking: BookingWithRelations,
  now: Date = new Date(),
): BookingListItemDTO {
  return {
    id: booking.id,
    confirmationCode: booking.confirmationCode ?? `SG-${booking.id}`,
    status: booking.status,
    paymentStatus: booking.paymentStatus,
    hotelId: booking.hotelId,
    hotel: booking.hotel.name,
    location: booking.hotel.location,
    image: booking.hotel.imageUrl,
    checkIn: booking.checkIn.toISOString(),
    checkOut: booking.checkOut.toISOString(),
    guests: booking.guests,
    total: toNumber(booking.totalPrice),
    canCancel: canCancelBooking(booking, now),
    canReview: canReviewBooking(booking),
    createdAt: booking.createdAt.toISOString(),
  };
}

/** Dashboard shape: the raw booking row (+ user/hotel/room) with money as numbers. */
export function toAdminBookingItem<
  T extends {
    subtotal: Prisma.Decimal;
    serviceFee: Prisma.Decimal;
    tax: Prisma.Decimal;
    totalPrice: Prisma.Decimal;
    room?: { price: Prisma.Decimal } | null;
    paymentMethod?: PaymentMethod | null;
  },
>(booking: T) {
  return {
    ...booking,
    // Same wire format as the mobile BookingDTO ('card' | 'mobile-money')
    paymentMethod: toApiPaymentMethod(booking.paymentMethod),
    subtotal: toNumber(booking.subtotal),
    serviceFee: toNumber(booking.serviceFee),
    tax: toNumber(booking.tax),
    totalPrice: toNumber(booking.totalPrice),
    room: booking.room ? { ...booking.room, price: toNumber(booking.room.price) } : null,
  };
}
