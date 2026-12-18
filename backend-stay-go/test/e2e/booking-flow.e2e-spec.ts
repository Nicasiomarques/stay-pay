import { NestExpressApplication } from '@nestjs/platform-express';
import * as request from 'supertest';
import { signWebhookBody } from '../../src/modules/payments/providers/webhook-signature';
import { createTestApp, E2E_WEBHOOK_SECRET, uniq } from './create-test-app';

/**
 * Core flow against a real database (seeded: `npx prisma migrate reset --force`):
 * register → login → availability → book → over-book 409 → pay (mobile money) → confirmed →
 * cancel → refunded; plus refresh-token rotation/reuse and ownership checks.
 */
describe('Booking + payment flow (e2e)', () => {
  let app: NestExpressApplication;
  let http: ReturnType<typeof request>;
  const api = (path: string) => `/api/v1${path}`;

  const NIGHTLY = 10000;
  // Far-future dates, unique per run, so the dedicated room is always free.
  const offsetDays = 400 + (Number(uniq().slice(-6)) % 300);
  const day = (n: number) =>
    new Date(Date.UTC(2027, 0, 1) + (offsetDays + n) * 86_400_000).toISOString();
  const checkIn = day(0);
  const checkOut = day(2);

  let roomId: number;
  let superToken: string;
  let userA: { token: string; refreshToken: string; id: number };
  let userB: { token: string };
  let bookingId: number;
  let paymentId: number;

  const register = async (name: string) => {
    const email = `e2e-${uniq()}@staygo.test`;
    const res = await http
      .post(api('/auth/register'))
      .send({ name, email, password: 'Passw0rd!' })
      .expect(201);
    return { email, res };
  };

  beforeAll(async () => {
    app = await createTestApp();
    http = request(app.getHttpServer());

    // A dedicated single-unit room in a seeded hotel, created by the superuser.
    const su = await http
      .post(api('/auth/login'))
      .send({
        email: 'admin@staygo.ao',
        password: process.env.SEED_SUPERUSER_PASSWORD ?? 'Admin123!',
      })
      .expect(200);
    superToken = su.body.token;
    const room = await http
      .post(api('/hotels/1/rooms'))
      .set('Authorization', `Bearer ${superToken}`)
      .send({ type: `E2E ${uniq()}`, price: NIGHTLY, capacity: 2, quantity: 1 })
      .expect(201);
    roomId = room.body.id ?? room.body.room?.id;
    expect(roomId).toEqual(expect.any(Number));
  });

  afterAll(async () => {
    // Remove the test room from the seeded hotel (its bookings keep roomId = null).
    if (roomId)
      await http
        .delete(api(`/hotels/1/rooms/${roomId}`))
        .set('Authorization', `Bearer ${superToken}`);
    await app?.close();
  });

  it('registers without leaking the password hash, then logs in', async () => {
    const { email, res } = await register('E2E Ana');
    expect(res.body.user).not.toHaveProperty('password');
    expect(res.body).toEqual(
      expect.objectContaining({
        token: expect.any(String),
        refreshToken: expect.any(String),
        expiresAt: expect.any(String),
      }),
    );

    const login = await http
      .post(api('/auth/login'))
      .send({ email, password: 'Passw0rd!' })
      .expect(200);
    expect(login.body.user).not.toHaveProperty('password');
    userA = {
      token: login.body.token,
      refreshToken: login.body.refreshToken,
      id: login.body.user.id,
    };

    await http.post(api('/auth/login')).send({ email, password: 'wrong-password' }).expect(401);
  });

  it('reports the room as available', async () => {
    const res = await http
      .get(api('/hotels/1/rooms/availability'))
      .query({ checkIn, checkOut, guests: 2 })
      .expect(200);
    const room = res.body.rooms.find((r: { id: number }) => r.id === roomId);
    expect(room).toEqual(
      expect.objectContaining({ quantity: 1, remaining: 1, available: true, price: NIGHTLY }),
    );
  });

  it('books with a server-side price (PENDING / UNPAID)', async () => {
    const res = await http
      .post(api('/bookings'))
      .set('Authorization', `Bearer ${userA.token}`)
      // Same payload the mobile app builds (src/mappers/bookingMapper.ts)
      .send({
        hotelId: 1,
        roomId,
        checkIn,
        checkOut,
        guests: 2,
        guestPhone: '+244923456789',
        paymentMethod: 'mobile-money',
      })
      .expect(201);
    const b = res.body.booking;
    bookingId = b.id;
    expect(b).toEqual(
      expect.objectContaining({
        status: 'PENDING',
        paymentStatus: 'UNPAID',
        paymentMethod: 'mobile-money',
        confirmationCode: expect.stringMatching(/^SG-/),
        canCancel: true,
        canReview: false,
      }),
    );
    const subtotal = 2 * NIGHTLY;
    expect(b.pricing).toEqual({
      subtotal,
      serviceFee: 15,
      tax: Math.round(subtotal * 0.08),
      total: subtotal + 15 + Math.round(subtotal * 0.08),
      currency: 'AOA',
    });
  });

  it('rejects unknown fields (mass assignment) on booking creation', async () => {
    await http
      .post(api('/bookings'))
      .set('Authorization', `Bearer ${userA.token}`)
      .send({
        hotelId: 1,
        roomId,
        checkIn,
        checkOut,
        guests: 1,
        paymentMethod: 'card',
        totalPrice: 1,
      })
      .expect(400);
  });

  it('refuses to over-book the last unit (409) and hides the booking from other users', async () => {
    const { res } = await register('E2E Bruno');
    userB = { token: res.body.token };
    await http
      .post(api('/bookings'))
      .set('Authorization', `Bearer ${userB.token}`)
      .send({
        hotelId: 1,
        roomId,
        checkIn: day(1),
        checkOut: day(3),
        guests: 1,
        paymentMethod: 'card',
      })
      .expect(409);

    await http
      .get(api(`/bookings/${bookingId}`))
      .set('Authorization', `Bearer ${userB.token}`)
      .expect(403);
    await http
      .post(api('/payments'))
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ bookingId, method: 'card' })
      .expect(403);
  });

  it('pays with mobile money and confirms the booking on a signed webhook', async () => {
    const res = await http
      .post(api('/payments'))
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ bookingId, method: 'mobile-money', phoneNumber: '923456789' })
      .expect(201);
    paymentId = res.body.payment.id;
    expect(res.body.payment).toEqual(
      expect.objectContaining({
        status: 'PENDING',
        method: 'mobile-money',
        provider: 'sandbox',
        checkoutUrl: null,
      }),
    );
    expect(res.body.booking.paymentStatus).toBe('PENDING');

    // A second payment while one is in flight is refused
    await http
      .post(api('/payments'))
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ bookingId, method: 'mobile-money', phoneNumber: '923456789' })
      .expect(409);

    const payload = JSON.stringify({ reference: res.body.payment.reference, status: 'SUCCEEDED' });
    await http
      .post(api('/payments/webhook/sandbox'))
      .set('Content-Type', 'application/json')
      .set('x-staygo-signature', 'sha256=deadbeef')
      .send(payload)
      .expect(401);
    await http
      .post(api('/payments/webhook/sandbox'))
      .set('Content-Type', 'application/json')
      .set('x-staygo-signature', signWebhookBody(payload, E2E_WEBHOOK_SECRET))
      .send(payload)
      .expect(200, { received: true });

    const polled = await http
      .get(api(`/payments/${paymentId}`))
      .set('Authorization', `Bearer ${userA.token}`)
      .expect(200);
    expect(polled.body.payment.status).toBe('SUCCEEDED');
    expect(polled.body.booking).toEqual(
      expect.objectContaining({ status: 'CONFIRMED', paymentStatus: 'PAID' }),
    );

    await http
      .get(api(`/payments/${paymentId}`))
      .set('Authorization', `Bearer ${userB.token}`)
      .expect(403);
  });

  it('cancels a paid booking and refunds it', async () => {
    await http
      .patch(api(`/bookings/${bookingId}/cancel`))
      .set('Authorization', `Bearer ${userB.token}`)
      .send({})
      .expect(403);

    const res = await http
      .patch(api(`/bookings/${bookingId}/cancel`))
      .set('Authorization', `Bearer ${userA.token}`)
      .send({ reason: 'Mudança de planos' })
      .expect(200);
    expect(res.body.booking).toEqual(
      expect.objectContaining({
        status: 'CANCELLED',
        paymentStatus: 'REFUNDED',
        canCancel: false,
        cancelledAt: expect.any(String),
      }),
    );

    const payment = await http
      .get(api(`/payments/${paymentId}`))
      .set('Authorization', `Bearer ${userA.token}`)
      .expect(200);
    expect(payment.body.payment.status).toBe('REFUNDED');

    const list = await http
      .get(api('/users/bookings'))
      .query({ status: 'cancelled' })
      .set('Authorization', `Bearer ${userA.token}`)
      .expect(200);
    expect(list.body.bookings.map((b: { id: number }) => b.id)).toContain(bookingId);
    expect(list.body.meta.cancelled).toBeGreaterThanOrEqual(1);
  });

  it('refunds a payment that succeeds after its booking was cancelled', async () => {
    // The room is free again after the cancellation
    const booked = await http
      .post(api('/bookings'))
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ hotelId: 1, roomId, checkIn, checkOut, guests: 1, paymentMethod: 'mobile-money' })
      .expect(201);
    const id = booked.body.booking.id;
    const pay = await http
      .post(api('/payments'))
      .set('Authorization', `Bearer ${userB.token}`)
      .send({ bookingId: id, method: 'mobile-money', phoneNumber: '+244923456780' })
      .expect(201);

    const cancelled = await http
      .patch(api(`/bookings/${id}/cancel`))
      .set('Authorization', `Bearer ${userB.token}`)
      .send({})
      .expect(200);
    expect(cancelled.body.booking.paymentStatus).toBe('FAILED');

    // The provider reports success afterwards: the money must go back
    const payload = JSON.stringify({ reference: pay.body.payment.reference, status: 'SUCCEEDED' });
    await http
      .post(api('/payments/webhook/sandbox'))
      .set('Content-Type', 'application/json')
      .set('x-staygo-signature', signWebhookBody(payload, E2E_WEBHOOK_SECRET))
      .send(payload)
      .expect(200);

    const after = await http
      .get(api(`/payments/${pay.body.payment.id}`))
      .set('Authorization', `Bearer ${userB.token}`)
      .expect(200);
    expect(after.body.payment.status).toBe('REFUNDED');
    expect(after.body.booking).toEqual(
      expect.objectContaining({ status: 'CANCELLED', paymentStatus: 'REFUNDED' }),
    );
  });

  it('rotates refresh tokens and revokes the whole family on reuse', async () => {
    const first = await http
      .post(api('/auth/refresh'))
      .send({ refreshToken: userA.refreshToken })
      .expect(200);
    expect(first.body.refreshToken).not.toBe(userA.refreshToken);
    expect(first.body.user).not.toHaveProperty('password');

    // Reusing the rotated token is treated as theft…
    await http.post(api('/auth/refresh')).send({ refreshToken: userA.refreshToken }).expect(401);
    // …so the token issued by the legitimate rotation is revoked too.
    await http
      .post(api('/auth/refresh'))
      .send({ refreshToken: first.body.refreshToken })
      .expect(401);

    // Access tokens stay valid until they expire; refresh tokens are not access tokens.
    await http
      .get(api('/users/profile'))
      .set('Authorization', `Bearer ${first.body.token}`)
      .expect(200);
    await http
      .get(api('/users/profile'))
      .set('Authorization', `Bearer ${first.body.refreshToken}`)
      .expect(401);
  });

  it('logs out with only the refresh token (expired access token case)', async () => {
    const { email } = await register('E2E Carla');
    const login = await http
      .post(api('/auth/login'))
      .send({ email, password: 'Passw0rd!' })
      .expect(200);
    await http
      .post(api('/auth/logout'))
      .send({ refreshToken: login.body.refreshToken })
      .expect(204);
    await http
      .post(api('/auth/refresh'))
      .send({ refreshToken: login.body.refreshToken })
      .expect(401);
    await http.post(api('/auth/logout')).send({}).expect(401);
  });

  it('does not let a hotel admin write server-managed hotel fields', async () => {
    const admin = await http
      .post(api('/auth/login'))
      .send({
        email: 'hotel2@staygo.ao',
        password: process.env.SEED_HOTEL_ADMIN_PASSWORD ?? 'Hotel123!',
      })
      .expect(200);
    const hotelId = admin.body.user.hotelId;
    const auth = `Bearer ${admin.body.token}`;
    await http
      .patch(api(`/hotels/${hotelId}`))
      .set('Authorization', auth)
      .send({ rating: 5 })
      .expect(400);
    await http
      .patch(api(`/hotels/${hotelId}`))
      .set('Authorization', auth)
      .send({ reviewCount: 9999 })
      .expect(400);
    const other = hotelId === 2 ? 3 : 2;
    await http
      .patch(api(`/hotels/${other}`))
      .set('Authorization', auth)
      .send({ name: 'Not mine' })
      .expect(403);
  });
});
