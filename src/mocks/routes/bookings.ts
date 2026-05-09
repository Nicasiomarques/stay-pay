import { Server, Response } from 'miragejs';
import type { AppRegistry } from '../server';

// Helper to verify authentication
function getUserFromToken(schema: any, request: any) {
  const token = request.requestHeaders.authorization?.replace('Bearer ', '');
  if (!token) {
    return null;
  }

  const authToken = schema.findBy('authToken', { token });
  if (!authToken) {
    return null;
  }

  return schema.find('user', authToken.userId);
}

export function bookingsRoutes(server: Server<AppRegistry>) {
  // POST /api/bookings - Create new booking
  server.post('/bookings', (schema, request) => {
    const user = getUserFromToken(schema, request);
    if (!user) {
      return new Response(
        401,
        {},
        { error: { code: 'UNAUTHORIZED', message: 'Autenticação necessária' } }
      );
    }

    const attrs = JSON.parse(request.requestBody);
    const { hotelId, roomId, checkIn, checkOut, guests, guestDetails, paymentMethod, pricing } = attrs;

    // Validate required fields
    if (!hotelId || !roomId || !checkIn || !checkOut || !guests || !guestDetails || !paymentMethod || !pricing) {
      return new Response(
        400,
        {},
        { error: { code: 'VALIDATION_ERROR', message: 'Campos obrigatórios faltando' } }
      );
    }

    // Verify hotel exists
    const hotel = schema.find('hotel', hotelId);
    if (!hotel) {
      return new Response(
        404,
        {},
        { error: { code: 'NOT_FOUND', message: 'Hotel não encontrado' } }
      );
    }

    const confirmationCode = `CNF-${Math.random().toString(36).substring(2, 10).toUpperCase()}`;
    const qrCode = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(confirmationCode)}`;

    const booking = schema.create('booking', {
      userId: user.id,
      hotelId,
      roomId,
      checkIn,
      checkOut,
      guests,
      guestDetails,
      paymentMethod,
      paymentDetails: attrs.paymentDetails || {},
      pricing,
      status: 'Confirmed',
      confirmationCode,
      qrCode,
      createdAt: new Date().toISOString(),
    });

    // Create notification
    schema.create('notification', {
      userId: user.id,
      type: 'booking_confirmed',
      title: 'Reserva Confirmada',
      message: `Sua reserva ${booking.id} foi confirmada com sucesso`,
      read: false,
      createdAt: new Date().toISOString(),
      data: { bookingId: booking.id },
    });

    return {
      booking: {
        id: booking.id,
        userId: booking.userId,
        hotelId: booking.hotelId,
        roomId: booking.roomId,
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        guests: booking.guests,
        guestDetails: booking.guestDetails,
        paymentMethod: booking.paymentMethod,
        paymentDetails: booking.paymentDetails,
        pricing: booking.pricing,
        status: booking.status,
        confirmationCode: booking.confirmationCode,
        qrCode: booking.qrCode,
        createdAt: booking.createdAt,
      },
      message: 'Reserva confirmada com sucesso',
    };
  });

  // GET /api/bookings/:bookingId - Get booking details
  server.get('/bookings/:bookingId', (schema, request) => {
    const user = getUserFromToken(schema, request);
    if (!user) {
      return new Response(
        401,
        {},
        { error: { code: 'UNAUTHORIZED', message: 'Autenticação necessária' } }
      );
    }

    const bookingId = request.params.bookingId;
    const booking = schema.find('booking', bookingId);

    if (!booking) {
      return new Response(
        404,
        {},
        { error: { code: 'NOT_FOUND', message: 'Reserva não encontrada' } }
      );
    }

    // Verify user owns this booking
    if (booking.userId !== user.id) {
      return new Response(
        403,
        {},
        { error: { code: 'FORBIDDEN', message: 'Acesso negado' } }
      );
    }

    const hotel = schema.find('hotel', String(booking.hotelId));
    const room = hotel?.rooms.find((r: any) => r.id === booking.roomId);

    return {
      booking: {
        id: booking.id,
        userId: booking.userId,
        hotelId: booking.hotelId,
        roomId: booking.roomId,
        hotel: hotel?.name,
        location: hotel?.location,
        room: {
          type: room?.type,
        },
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        guests: booking.guests,
        guestDetails: booking.guestDetails,
        paymentMethod: booking.paymentMethod,
        paymentDetails: booking.paymentDetails,
        pricing: booking.pricing,
        status: booking.status,
        confirmationCode: booking.confirmationCode,
        qrCode: booking.qrCode,
        createdAt: booking.createdAt,
      }
    };
  });

  // PATCH /api/bookings/:bookingId/cancel - Cancel a booking
  server.patch('/bookings/:bookingId/cancel', (schema, request) => {
    const user = getUserFromToken(schema, request);
    if (!user) {
      return new Response(
        401,
        {},
        { error: { code: 'UNAUTHORIZED', message: 'Autenticação necessária' } }
      );
    }

    const bookingId = request.params.bookingId;
    const booking = schema.find('booking', bookingId);

    if (!booking) {
      return new Response(
        404,
        {},
        { error: { code: 'NOT_FOUND', message: 'Reserva não encontrada' } }
      );
    }

    // Verify user owns this booking
    if (booking.userId !== user.id) {
      return new Response(
        403,
        {},
        { error: { code: 'FORBIDDEN', message: 'Acesso negado' } }
      );
    }

    // Check if booking can be cancelled
    if (booking.status === 'Cancelled') {
      return new Response(
        400,
        {},
        { error: { code: 'INVALID_STATUS', message: 'Reserva já foi cancelada' } }
      );
    }

    // Update booking status
    booking.update({ status: 'Cancelled' });

    // Create notification
    schema.create('notification', {
      userId: user.id,
      type: 'booking_cancelled',
      title: 'Reserva Cancelada',
      message: `Sua reserva ${booking.id} foi cancelada`,
      read: false,
      createdAt: new Date().toISOString(),
      data: { bookingId: booking.id },
    });

    return {
      booking: {
        id: booking.id,
        userId: booking.userId,
        hotelId: booking.hotelId,
        roomId: booking.roomId,
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        guests: booking.guests,
        guestDetails: booking.guestDetails,
        paymentMethod: booking.paymentMethod,
        paymentDetails: booking.paymentDetails,
        pricing: booking.pricing,
        status: 'Cancelled',
        confirmationCode: booking.confirmationCode,
        qrCode: booking.qrCode,
        createdAt: booking.createdAt,
      },
      message: 'Reserva cancelada com sucesso'
    };
  });

  // GET /api/users/bookings - Get all user bookings
  server.get('/users/bookings', (schema, request) => {
    const user = getUserFromToken(schema, request);

    // For development: return empty bookings if not authenticated
    if (!user) {
      return {
        bookings: [],
        total: 0,
        page: 1,
      };
    }

    const getParam = (key: string): string | undefined => {
      const v = request.queryParams[key];
      if (v == null) return undefined;
      return Array.isArray(v) ? v[0] : v;
    };
    const status = getParam('status');
    const page = getParam('page') ?? '1';
    const limit = getParam('limit') ?? getParam('perPage') ?? '10';

    const allBookings = schema.where('booking', { userId: user.id }).models;
    const now = new Date();

    // Count by status for meta
    const upcoming = allBookings.filter(
      b => new Date(b.checkIn) > now && b.status === 'Confirmed'
    ).length;
    const completed = allBookings.filter(
      b => new Date(b.checkOut) < now || b.status === 'Completed'
    ).length;
    const cancelled = allBookings.filter(b => b.status === 'Cancelled').length;

    let bookings = [...allBookings];

    // Filter by status
    if (status === 'upcoming') {
      bookings = bookings.filter(
        b => new Date(b.checkIn) > now && b.status === 'Confirmed'
      );
    } else if (status === 'completed') {
      bookings = bookings.filter(
        b => new Date(b.checkOut) < now || b.status === 'Completed'
      );
    } else if (status === 'cancelled') {
      bookings = bookings.filter(b => b.status === 'Cancelled');
    }

    // Sort by creation date (newest first)
    bookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Pagination
    const pageNum = parseInt(page || '1');
    const limitNum = parseInt(limit || '10');
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    const paginatedBookings = bookings.slice(startIndex, endIndex);

    // Enrich with hotel data
    const bookingsWithHotels = paginatedBookings.map(booking => {
      const hotel = schema.find('hotel', String(booking.hotelId));
      return {
        id: booking.id,
        hotelId: booking.hotelId,
        hotel: hotel?.name,
        location: hotel?.location,
        image: hotel?.image,
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        guests: booking.guests,
        status: booking.status,
        total: booking.pricing?.total ?? 0,
        createdAt: booking.createdAt,
      };
    });

    return {
      bookings: bookingsWithHotels,
      meta: {
        total: allBookings.length,
        upcoming,
        completed,
        cancelled,
      },
      page: pageNum,
    };
  });
}
