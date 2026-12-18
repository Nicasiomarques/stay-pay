import { NestExpressApplication } from '@nestjs/platform-express';
import * as request from 'supertest';
import { PrismaService } from '../../src/config/prisma/prisma.service';
import { createTestApp, uniq } from './create-test-app';

/**
 * Reviews need a finished stay: a user without one gets 403; a CONFIRMED booking whose check-out
 * passed is moved to COMPLETED by the booking sweep (lazy, on GET /users/bookings) and can be reviewed.
 */
describe('Reviews require a stay (e2e)', () => {
  let app: NestExpressApplication;
  let http: ReturnType<typeof request>;
  let prisma: PrismaService;
  const api = (path: string) => `/api/v1${path}`;
  const HOTEL_ID = 1;

  let token: string;
  let userId: number;
  let bookingId: number | undefined;
  let reviewId: number | undefined;

  beforeAll(async () => {
    app = await createTestApp();
    http = request(app.getHttpServer());
    prisma = app.get(PrismaService);
    const res = await http
      .post(api('/auth/register'))
      .send({
        name: 'E2E Reviewer',
        email: `e2e-review-${uniq()}@staygo.test`,
        password: 'Passw0rd!',
      })
      .expect(201);
    token = res.body.token;
    userId = res.body.user.id;
  });

  afterAll(async () => {
    // Deleting through the API recalculates the hotel rating.
    if (reviewId)
      await http.delete(api(`/reviews/${reviewId}`)).set('Authorization', `Bearer ${token}`);
    if (userId) await prisma.user.delete({ where: { id: userId } }).catch(() => undefined);
    await app?.close();
  });

  const review = { rating: 5, comment: 'Estadia excelente, recomendo a todos.' };

  it('rejects a review from a user who never stayed at the hotel', async () => {
    const res = await http
      .post(api(`/hotels/${HOTEL_ID}/reviews`))
      .set('Authorization', `Bearer ${token}`)
      .send(review)
      .expect(403);
    expect(JSON.stringify(res.body)).toContain('estadia');
  });

  it('completes a confirmed booking past check-out and then accepts the review', async () => {
    const day = 86_400_000;
    const booking = await prisma.booking.create({
      data: {
        userId,
        hotelId: HOTEL_ID,
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
        checkIn: new Date(Date.now() - 3 * day),
        checkOut: new Date(Date.now() - day),
        totalPrice: 1000,
      },
    });
    bookingId = booking.id;

    const list = await http
      .get(api('/users/bookings'))
      .query({ status: 'completed' })
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    const item = list.body.bookings.find((b: { id: number }) => b.id === bookingId);
    expect(item).toEqual(expect.objectContaining({ status: 'COMPLETED', canReview: true }));

    const created = await http
      .post(api(`/hotels/${HOTEL_ID}/reviews`))
      .set('Authorization', `Bearer ${token}`)
      .send({ ...review, bookingId })
      .expect(201);
    reviewId = created.body.review.id;
    expect(created.body.review).toEqual(expect.objectContaining({ rating: 5, hotelId: HOTEL_ID }));
  });
});
