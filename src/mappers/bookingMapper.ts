/**
 * Booking Mapper
 * Transforms API DTOs to domain models used in components
 */

import {
  BookingDTO,
  BookingListDTO,
  CreateBookingRequestDTO,
  UserBookingsMetaDTO,
} from '@/types/dto';
import type {
  BookingStatus,
  BookingPaymentStatus,
  BookingPaymentMethod,
} from '@/types/booking';
import { toRoomId } from './hotelMapper';

export interface BookingPricing {
  subtotal: number;
  serviceFee: number;
  tax: number;
  total: number;
  currency: 'AOA';
}

/**
 * Booking detail (GET /bookings/:id, POST /bookings, payments responses)
 */
export interface BookingDetail {
  id: string;
  confirmationCode: string;
  status: BookingStatus;
  paymentStatus: BookingPaymentStatus;
  paymentMethod: BookingPaymentMethod | null;
  hotelId: number;
  /** Hotel name */
  hotel: string;
  location: string;
  image: string;
  room: { id: number; type: string; price: number; capacity: number } | null;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestDetails: { name: string; email: string; phone: string | null };
  pricing: BookingPricing;
  canCancel: boolean;
  canReview: boolean;
  cancelledAt: string | null;
  cancellationReason: string | null;
  createdAt: string;
}

/**
 * Booking list item (GET /users/bookings)
 */
export interface BookingListItem {
  id: string;
  confirmationCode: string;
  status: BookingStatus;
  paymentStatus: BookingPaymentStatus;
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

export type BookingsMeta = UserBookingsMetaDTO;

export interface BookingsPage {
  bookings: BookingListItem[];
  meta: BookingsMeta;
}

/**
 * Maps BookingDTO from API to BookingDetail model
 */
export const mapBookingDTOToBookingDetail = (dto: BookingDTO): BookingDetail => ({
  id: String(dto.id),
  confirmationCode: dto.confirmationCode,
  status: dto.status,
  paymentStatus: dto.paymentStatus,
  paymentMethod: dto.paymentMethod,
  hotelId: dto.hotel.id,
  hotel: dto.hotel.name,
  location: dto.hotel.location,
  image: dto.hotel.imageUrl,
  room: dto.room,
  checkIn: dto.checkIn,
  checkOut: dto.checkOut,
  guests: dto.guests,
  guestDetails: dto.guestDetails,
  pricing: dto.pricing,
  canCancel: dto.canCancel,
  canReview: dto.canReview,
  cancelledAt: dto.cancelledAt,
  cancellationReason: dto.cancellationReason ?? null,
  createdAt: dto.createdAt,
});

/**
 * Maps BookingListDTO from API to BookingListItem model
 */
export const mapBookingListDTOToBookingListItem = (dto: BookingListDTO): BookingListItem => ({
  id: String(dto.id),
  confirmationCode: dto.confirmationCode,
  status: dto.status,
  paymentStatus: dto.paymentStatus,
  hotelId: dto.hotelId,
  hotel: dto.hotel,
  location: dto.location,
  image: dto.image,
  checkIn: dto.checkIn,
  checkOut: dto.checkOut,
  guests: dto.guests,
  total: dto.total,
  canCancel: dto.canCancel,
  canReview: dto.canReview,
  createdAt: dto.createdAt,
});

export const mapBookingListDTOsToBookingListItems = (dtos: BookingListDTO[]): BookingListItem[] =>
  dtos.map(mapBookingListDTOToBookingListItem);

/**
 * Parameters to create a booking. Prices are never sent: the server computes them.
 */
export interface CreateBookingParams {
  hotelId: number;
  /** Required for hotels; optional for pensão hourly stays */
  roomId?: string | number;
  checkIn: string;
  /** Omit for hourly (pensão) stays — send `hours` instead */
  checkOut?: string;
  hours?: number;
  guests: number;
  guestName?: string;
  guestEmail?: string;
  guestPhone?: string;
  paymentMethod: BookingPaymentMethod;
}

export const mapCreateBookingParamsToDTO = (
  params: CreateBookingParams
): CreateBookingRequestDTO => {
  // Accepts the plain id or the composite "<hotelId>-<roomId>" returned by the hotel endpoints
  const roomId = params.roomId !== undefined ? Number(toRoomId(params.roomId)) : undefined;
  return {
    hotelId: params.hotelId,
    ...(roomId !== undefined && Number.isFinite(roomId) ? { roomId } : {}),
    checkIn: params.checkIn,
    ...(params.checkOut ? { checkOut: params.checkOut } : {}),
    ...(params.hours ? { hours: params.hours } : {}),
    guests: params.guests,
    ...(params.guestName ? { guestName: params.guestName } : {}),
    ...(params.guestEmail ? { guestEmail: params.guestEmail } : {}),
    ...(params.guestPhone ? { guestPhone: params.guestPhone } : {}),
    paymentMethod: params.paymentMethod,
  };
};
