/**
 * Data Transfer Objects (DTOs) for Booking API responses
 * Mirrors docs/contracts/api-v1-contract.md (Booking DTO section).
 */

export type BookingStatusDTO = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
export type BookingPaymentStatusDTO = 'UNPAID' | 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type BookingPaymentMethodDTO = 'card' | 'mobile-money';

export interface BookingPricingDTO {
  subtotal: number;
  serviceFee: number;
  tax: number;
  total: number;
  currency: 'AOA';
}

export interface BookingDTO {
  id: number;
  confirmationCode: string;
  status: BookingStatusDTO;
  paymentStatus: BookingPaymentStatusDTO;
  paymentMethod: BookingPaymentMethodDTO | null;
  hotel: { id: number; name: string; location: string; imageUrl: string };
  room: { id: number; type: string; price: number; capacity: number } | null;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestDetails: { name: string; email: string; phone: string | null };
  pricing: BookingPricingDTO;
  canCancel: boolean;
  canReview: boolean;
  cancelledAt: string | null;
  /** Reason typed by the guest when cancelling (null when none / older API) */
  cancellationReason: string | null;
  createdAt: string;
}

/** Item of GET /users/bookings */
export interface BookingListDTO {
  id: number;
  confirmationCode: string;
  status: BookingStatusDTO;
  paymentStatus: BookingPaymentStatusDTO;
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

export interface UserBookingsMetaDTO {
  total: number;
  upcoming: number;
  completed: number;
  cancelled: number;
  page: number;
  perPage: number;
}

// API Response types
export interface BookingDetailResponseDTO {
  booking: BookingDTO;
}

export interface UserBookingsResponseDTO {
  bookings: BookingListDTO[];
  meta: UserBookingsMetaDTO;
}

export interface CreateBookingResponseDTO {
  booking: BookingDTO;
  message: string;
}

export interface CancelBookingResponseDTO {
  booking: BookingDTO;
  message: string;
}

// API Request types

/** POST /bookings — the server computes every price; no card data is ever sent */
export interface CreateBookingRequestDTO {
  hotelId: number;
  roomId?: number;
  checkIn: string;
  checkOut?: string;
  hours?: number;
  guests: number;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  paymentMethod: BookingPaymentMethodDTO;
}

export interface CancelBookingRequestDTO {
  /** Optional, max 500 characters */
  reason?: string;
}

export interface UserBookingsParamsDTO {
  status?: 'upcoming' | 'completed' | 'cancelled';
  page?: number;
  perPage?: number;
}
