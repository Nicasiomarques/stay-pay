import { toNumber } from './format';
import type {
  Booking,
  BookingStats,
  DashboardStats,
  RevenueData,
  RevenuePeriod,
  RevenueResponse,
} from '@/types/api';

type Raw = Record<string, any>;

function nullableString(value: unknown): string | null {
  return typeof value === 'string' && value.length > 0 ? value : null;
}

/** Normalises a raw booking row (Prisma Decimal strings, optional new contract fields). */
export function normalizeBooking(raw: Raw): Booking {
  const pricing: Raw = raw.pricing ?? {};
  const room = raw.room
    ? { ...raw.room, price: toNumber(raw.room.price), capacity: toNumber(raw.room.capacity) }
    : null;
  return {
    id: raw.id,
    userId: raw.userId,
    hotelId: raw.hotelId ?? raw.hotel?.id,
    roomId: raw.roomId ?? room?.id ?? null,
    confirmationCode: nullableString(raw.confirmationCode),
    checkIn: raw.checkIn,
    checkOut: raw.checkOut,
    guests: toNumber(raw.guests) || 1,
    guestName: nullableString(raw.guestName ?? raw.guestDetails?.name),
    guestEmail: nullableString(raw.guestEmail ?? raw.guestDetails?.email),
    guestPhone: nullableString(raw.guestPhone ?? raw.guestDetails?.phone),
    subtotal: toNumber(raw.subtotal ?? pricing.subtotal),
    serviceFee: toNumber(raw.serviceFee ?? pricing.serviceFee),
    tax: toNumber(raw.tax ?? pricing.tax),
    totalPrice: toNumber(raw.totalPrice ?? raw.total ?? pricing.total),
    status: raw.status,
    paymentStatus: raw.paymentStatus ?? 'UNPAID',
    paymentMethod: raw.paymentMethod ?? null,
    cancelledAt: raw.cancelledAt ?? null,
    cancellationReason: raw.cancellationReason ?? null,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt ?? raw.createdAt,
    user: raw.user ?? undefined,
    hotel: raw.hotel && typeof raw.hotel === 'object' ? raw.hotel : undefined,
    room,
  };
}

/** GET /bookings returns an array today; accept `{ bookings }` too in case it gets paginated. */
export function normalizeBookingList(data: unknown): Booking[] {
  const list = Array.isArray(data) ? data : ((data as Raw)?.bookings ?? []);
  return (list as Raw[]).map(normalizeBooking);
}

export function normalizeBookingStats(raw: Raw | undefined): BookingStats {
  return {
    total: toNumber(raw?.total),
    pending: toNumber(raw?.pending),
    confirmed: toNumber(raw?.confirmed),
    completed: toNumber(raw?.completed),
    cancelled: toNumber(raw?.cancelled),
    totalRevenue: toNumber(raw?.totalRevenue),
  };
}

/**
 * GET /dashboard/stats returns `{ overview, revenue, ... }` for a SUPERUSER without hotelId
 * and `{ hotel, bookings, revenue, reviews, rooms }` for a single hotel.
 */
export function normalizeDashboardStats(raw: Raw): DashboardStats {
  if (raw?.overview) {
    return {
      totalRevenue: toNumber(raw.revenue?.total),
      monthlyRevenue: toNumber(raw.revenue?.monthly),
      totalBookings: toNumber(raw.overview.totalBookings),
      pendingBookings: 0,
      confirmedBookings: 0,
      completedBookings: 0,
      cancelledBookings: 0,
      activeBookings: toNumber(raw.overview.activeBookings),
      averageRating: null,
      totalHotels: toNumber(raw.overview.totalHotels),
      totalRooms: null,
    };
  }
  const bookings: Raw = raw?.bookings ?? {};
  return {
    totalRevenue: toNumber(raw?.revenue?.total),
    monthlyRevenue: toNumber(raw?.revenue?.currentMonth),
    totalBookings: toNumber(bookings.total),
    pendingBookings: toNumber(bookings.pending),
    confirmedBookings: toNumber(bookings.confirmed),
    completedBookings: toNumber(bookings.completed),
    cancelledBookings: toNumber(bookings.cancelled),
    activeBookings: toNumber(bookings.pending) + toNumber(bookings.confirmed),
    averageRating: raw?.reviews ? toNumber(raw.reviews.averageRating) : null,
    totalHotels: null,
    totalRooms: raw?.rooms ? toNumber(raw.rooms.total) : null,
  };
}

export function normalizeRevenue(raw: Raw, period: RevenuePeriod): RevenueResponse {
  const rows: Raw[] = Array.isArray(raw) ? raw : (raw?.data ?? []);
  const data: RevenueData[] = rows
    .map((row) => ({
      date: String(row.date),
      revenue: toNumber(row.revenue),
      bookings: toNumber(row.bookings ?? row.count),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
  return {
    period: (raw?.period as RevenuePeriod) ?? period,
    data,
    totalRevenue: raw?.totalRevenue !== undefined
      ? toNumber(raw.totalRevenue)
      : data.reduce((sum, d) => sum + d.revenue, 0),
    totalBookings: raw?.totalBookings !== undefined
      ? toNumber(raw.totalBookings)
      : data.reduce((sum, d) => sum + d.bookings, 0),
  };
}
