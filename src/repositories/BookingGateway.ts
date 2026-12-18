import { IHttpClient } from '@/lib/httpClient';
import * as DTOs from '@/types/dto';
import {
  mapBookingDTOToBookingDetail,
  mapBookingListDTOsToBookingListItems,
  BookingDetail,
  BookingsPage,
} from '@/mappers';

export const createBookingGateway = (httpClient: IHttpClient) => {
  /** GET /users/bookings — own bookings, optional status filter + counters in meta */
  const getUserBookings = async (params?: DTOs.UserBookingsParamsDTO): Promise<BookingsPage> => {
    const response = await httpClient.get<DTOs.UserBookingsResponseDTO>('/users/bookings', {
      params: params ? { ...params } : undefined,
    });

    return {
      bookings: mapBookingListDTOsToBookingListItems(response.data.bookings ?? []),
      meta: response.data.meta,
    };
  };

  const getBookingById = async (bookingId: string): Promise<BookingDetail> => {
    const response = await httpClient.get<DTOs.BookingDetailResponseDTO>(`/bookings/${bookingId}`);
    return mapBookingDTOToBookingDetail(response.data.booking);
  };

  /** POST /bookings — the booking starts PENDING/UNPAID; prices are computed by the server */
  const createBooking = async (bookingData: DTOs.CreateBookingRequestDTO): Promise<{
    booking: BookingDetail;
    message: string;
  }> => {
    const response = await httpClient.post<DTOs.CreateBookingResponseDTO>('/bookings', bookingData);

    return {
      booking: mapBookingDTOToBookingDetail(response.data.booking),
      message: response.data.message,
    };
  };

  const cancelBooking = async (bookingId: string, reason?: string): Promise<{
    booking: BookingDetail;
    message: string;
  }> => {
    const trimmed = reason?.trim();
    const body: DTOs.CancelBookingRequestDTO = trimmed ? { reason: trimmed } : {};
    const response = await httpClient.patch<DTOs.CancelBookingResponseDTO>(
      `/bookings/${bookingId}/cancel`,
      body
    );

    return {
      booking: mapBookingDTOToBookingDetail(response.data.booking),
      message: response.data.message,
    };
  };

  return {
    getUserBookings,
    getBookingById,
    createBooking,
    cancelBooking,
  };
};

export type BookingGateway = ReturnType<typeof createBookingGateway>;
