/** Booking lifecycle status (from the API, uppercase) */
export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';

/** Payment status of a booking */
export type BookingPaymentStatus = 'UNPAID' | 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';

/** Payment methods accepted by the API */
export type BookingPaymentMethod = 'card' | 'mobile-money';
