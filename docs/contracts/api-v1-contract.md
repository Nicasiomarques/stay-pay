# StayGo API v1 — contract for the bookings / payments / auth fixes

Base URL: `/api/v1`. All money values are numbers in AOA (Kwanza), JSON numbers (not strings).
All dates are ISO 8601 strings. Errors keep the existing `HttpExceptionFilter` shape.
The Prisma schema (`backend-stay-go/prisma/schema.prisma`) and migration
`20261217230000_bookings_payments_refresh_tokens` are already written — do not change the schema
without telling the lead.

## Pricing (server is the only source of truth)

- Hotel stay: `subtotal = nights * room.price`, `nights = ceil((checkOut - checkIn) / 1 day)`, min 1, max 30.
- Pensão hourly stay: when `hours` is sent and the hotel has a `PensaoHourlyPrice` with `duration = hours`,
  `subtotal = that price`, `checkOut = checkIn + hours`. `roomId` is optional for pensão.
- `serviceFee = 15`, `tax = round(subtotal * 0.08)`, `total = subtotal + serviceFee + tax`.
  (Same constants as `src/utils/pricing.ts` in the app; the app may show an estimate but the server
  recalculates and never trusts a client price.)

## Booking DTO (mobile-facing)

```ts
type BookingStatus = 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
type PaymentStatus = 'UNPAID' | 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
type PaymentMethod = 'card' | 'mobile-money';

interface BookingDTO {
  id: number;
  confirmationCode: string;            // e.g. "SG-7K2M9Q", generated server side, unique
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | null;
  hotel: { id: number; name: string; location: string; imageUrl: string };
  room: { id: number; type: string; price: number; capacity: number } | null;
  checkIn: string;
  checkOut: string;
  guests: number;
  guestDetails: { name: string; email: string; phone: string | null };
  pricing: { subtotal: number; serviceFee: number; tax: number; total: number; currency: 'AOA' };
  canCancel: boolean;                  // status PENDING|CONFIRMED and checkIn in the future
  canReview: boolean;                  // status COMPLETED and no review yet for this booking
  cancelledAt: string | null;
  createdAt: string;
}

interface BookingListItemDTO {
  id: number;
  confirmationCode: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  hotelId: number;
  hotel: string;          // hotel name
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
```

## Booking endpoints

| Method & path | Who | Body / query | Response |
|---|---|---|---|
| `POST /bookings` | any logged-in user | `{ hotelId, roomId?, checkIn, checkOut?, hours?, guests, guestName?, guestEmail?, guestPhone?, paymentMethod }` | `201 { booking: BookingDTO, message }` |
| `GET /users/bookings` | logged-in user (own only) | `?status=upcoming\|completed\|cancelled&page=1&perPage=20` | `{ bookings: BookingListItemDTO[], meta: { total, upcoming, completed, cancelled, page, perPage } }` |
| `GET /bookings/:id` | owner, hotel admin of that hotel, superuser | — | `{ booking: BookingDTO }` |
| `PATCH /bookings/:id/cancel` | owner (or admin of hotel / superuser) | `{ reason? }` | `{ booking: BookingDTO, message }` |
| `GET /bookings`, `GET /bookings/stats`, `PATCH /bookings/:id/status` | dashboard — unchanged paths; list items gain the new fields (`confirmationCode`, `guests`, `paymentStatus`, `room`); `paymentMethod` uses the same wire values as the app (`'card' \| 'mobile-money'`) | | |
| `GET /hotels/:hotelId/rooms/availability` | public | `?checkIn&checkOut&guests` | `{ available: boolean, rooms: Array<{ id, type, price, capacity, quantity, remaining, available }> }` |

Rules for `POST /bookings`:
- `checkIn` not in the past (allow today), `checkOut > checkIn`, max 30 nights; `guests` 1..room.capacity.
- `roomId` must belong to `hotelId` (400 otherwise). Required for non-pensão hotels.
- Availability: overlapping bookings for the room with status `PENDING` or `CONFIRMED` must be `< room.quantity`,
  checked inside a `Serializable` transaction (409 `Quarto indisponível para as datas escolhidas` otherwise).
  Overlap = `existing.checkIn < new.checkOut AND existing.checkOut > new.checkIn`.
- `guestName/guestEmail` default to the logged-in user's name/email.
- New booking: `status = PENDING`, `paymentStatus = UNPAID`, `paymentMethod` stored.
- `PENDING` bookings with `paymentStatus` `UNPAID` or `FAILED` older than 30 minutes do not block availability
  (treat as expired in the overlap query). A payment in flight (`paymentStatus = PENDING`) keeps the hold.
- Expired holds are set to `CANCELLED` (+ `cancelledAt`) by a sweep every 5 min and lazily before `GET /users/bookings`
  and `GET /bookings` (`BookingExpiryService`). Paying an expired-but-not-yet-swept booking re-checks availability.
- The same sweep (same schedule and lazy path) sets `CONFIRMED` bookings whose `checkOut < now` to `COMPLETED`,
  which is what makes `canReview` become true after a stay.
- A user may hold at most 3 unpaid, unexpired `PENDING` bookings: the 4th `POST /bookings` returns
  `429 Tem demasiadas reservas por pagar…` (stops one account from blocking a hotel's inventory).
- Upcoming = PENDING|CONFIRMED with checkOut >= now. Completed = COMPLETED (or CONFIRMED with checkOut < now). Cancelled = CANCELLED.

Late payments: if a payment succeeds (webhook or status refresh) after its booking was cancelled, the server records it
and immediately refunds it through the provider (payment `REFUNDED`, booking `paymentStatus = REFUNDED`).

Cancel: only when `canCancel`; sets `CANCELLED` + `cancelledAt`; if `paymentStatus = PAID`, refund through the
payment provider and set `paymentStatus = REFUNDED` (payment row status `REFUNDED`).

## Payment endpoints (new `payments` module)

No card number, CVV or expiry ever reaches our backend. Cards are paid on the provider's hosted checkout
(`checkoutUrl`). The validation pipe already rejects unknown fields.

```ts
interface PaymentDTO {
  id: number;
  bookingId: number;
  reference: string;                 // our reference, e.g. "PAY-..."
  method: 'card' | 'mobile-money';
  provider: string;                  // 'sandbox' | 'multicaixa-express' | 'unitel-money' ...
  amount: number;
  currency: 'AOA';
  status: 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'REFUNDED';
  checkoutUrl: string | null;        // card: open in an in-app browser; null for mobile money
  failureReason: string | null;
  createdAt: string;
}
```

| Method & path | Who | Body | Response |
|---|---|---|---|
| `POST /payments` | booking owner | `{ bookingId, method: 'card'\|'mobile-money', phoneNumber? }` (`phoneNumber` required for mobile money, Angolan format `+2449XXXXXXXX` or `9XXXXXXXX`) | `201 { payment: PaymentDTO, booking: BookingDTO }` |
| `GET /payments/:id` | booking owner, hotel admin, superuser | — | `{ payment: PaymentDTO, booking: BookingDTO }` (app polls this every 3 s while `PENDING`) |
| `POST /payments/webhook/:provider` | public, verified by HMAC-SHA256 of raw body with `PAYMENTS_WEBHOOK_SECRET` in header `x-staygo-signature` | provider payload | `200 { received: true }` |

Rules:
- Amount always = `booking.totalPrice`. Only for bookings with `status = PENDING` and `paymentStatus in (UNPAID, FAILED)`.
- On `SUCCEEDED`: payment `SUCCEEDED`, booking `paymentStatus = PAID`, `status = CONFIRMED`. On `FAILED`: booking `paymentStatus = FAILED`.
- Provider abstraction: `PaymentProvider` interface (`createPayment`, `getStatus`, `refund`, `verifyWebhook`), chosen with env `PAYMENTS_PROVIDER` (default `sandbox`).
- `sandbox` provider (for development and demos): card → `SUCCEEDED` immediately (`checkoutUrl = null`);
  mobile money → `PENDING`, becomes `SUCCEEDED` when status is read ≥ 5 s after creation; phone numbers ending
  in `0000` → `FAILED` ("Pagamento recusado"). In `NODE_ENV=production` the app refuses to start with the
  sandbox provider unless `PAYMENTS_ALLOW_SANDBOX=true`.
- Old paths `/payments/process`, `/payments/mobile-money`, `/payments/:id/status`, `/payments/refund` are removed from the app.

## Reviews

- `GET /hotels/:hotelId/reviews?page&limit&sortBy=date-desc|date-asc|rating-desc|rating-asc` →
  `{ reviews: Array<{ id, hotelId, rating, comment, createdAt, updatedAt, helpfulCount, user: { id, name, avatar? } }>, meta }`.
- `GET /hotels/:hotelId/reviews/average` → `{ averageRating, totalReviews, ratingDistribution: { 1..5 } }`.
  The app reads both (ReviewGateway) for the hotel screen.
- `POST /hotels/:hotelId/reviews` (logged in) `{ rating, comment, bookingId? }`. With `bookingId`: the booking must be the
  user's, at that hotel, `COMPLETED` with check-out passed, and not yet reviewed. Without `bookingId`: the user must have a
  `COMPLETED` booking (or `CONFIRMED` with `checkOut < now`) at that hotel, else `403`; one such review per hotel (`409`).
- Hotel `rating` / `reviewCount` are server-managed: recalculated by `ReviewsService` on every review create/update/delete.

`POST /reviews/:id/helpful` (logged in) → `{ helpfulCount }`. Increments `helpfulCount`. One vote per user is
not tracked yet (acceptable for now; document it).

## Auth

- Response shape unchanged: `{ user, token, refreshToken, expiresAt }` for register / login / refresh.
- Access token: JWT signed with `JWT_SECRET`, 15 min, payload `{ sub, type: 'access' }` (role/hotelId may also be
  included but the server must load role/hotelId from the database in `JwtStrategy.validate`, so a demoted admin
  loses access immediately). Tokens without `type: 'access'` are rejected.
- Refresh token: opaque random string (48 bytes base64url), stored as sha256 in `refresh_tokens`, 30 days.
  `POST /auth/refresh { refreshToken }` rotates: old row revoked + `replacedById`; presenting a revoked token
  revokes every refresh token of that user (reuse detection) and returns 401.
- `POST /auth/logout { refreshToken? }` → 204. With `refreshToken`: revokes that token; no access token needed (an
  expired session can still log out). Without it: revokes all of the user's tokens and a valid access token is required (401 otherwise).
- Login runs bcrypt even for unknown emails (no timing-based user enumeration).
- Password minimum 8 characters on register (existing users unaffected).
- Rate limiting active in every environment except `NODE_ENV=test`: global 100 req/min/IP; `login`, `register`,
  `refresh`, `logout`, `forgot-password` 10 req/min/IP (raised from 5: Angolan carriers put many users behind CGNAT).
- Forgot/reset password stay as they are (need an email provider; out of scope, keep honest messages).

## Users

- Avatar upload stays at `POST /users/avatar` (the app must call this path).

## Hotel writes (`POST /hotels` superuser, `PATCH /hotels/:id` superuser or that hotel's admin)

Body (`CreateHotelDto` / `UpdateHotelDto`, unknown fields → 400): `{ name, description?, location, images?: string[] (https URLs,
first = thumbnail), categories?: ('hotel'|'pensao'|'luxury'|'resort'|'inn'|'budget'|'boutique'|'business')[],
offers?: Array<{ title, description?, originalPrice, discountType?: 'PERCENTAGE'|'FIXED', discountValue, startDate, endDate,
isActive?, services?: { name, price? }[] }> }`. `discountValue` is a percentage (0–100) for `PERCENTAGE`, an AOA amount
for `FIXED`. `rating`, `reviewCount`, ids and computed prices are rejected. `offers`/`categories`, when sent, replace the
existing ones. The dashboard builds this payload in `dashboard/src/hooks/useHotels.ts` (`toHotelPayload`).

## Request size

JSON bodies up to 6 MB (avatar data URLs, `POST /users/avatar`, max ~4.5 MB base64).

## Hotel ownership

Every write that targets a hotel (hotel update/thumbnail, rooms CUD, product-services CUD, staff create/update/delete,
booking status updates) must check: `SUPERUSER` → allowed; `HOTEL_ADMIN` → only if `user.hotelId === hotelId`;
otherwise 403 `Só pode gerir o seu próprio hotel`. For nested resources (`/hotels/:hotelId/rooms/:id`) the room
must also belong to `:hotelId` (404 otherwise).
