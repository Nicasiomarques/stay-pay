import { BadRequestException } from '@nestjs/common';
import { assertCheckInNotPast, calculatePricing, countNights, quoteStay } from './pricing';

const d = (s: string) => new Date(s);

describe('pricing', () => {
  it('calculates fee, 8% tax (rounded) and total', () => {
    expect(calculatePricing(90000)).toEqual({
      subtotal: 90000,
      serviceFee: 15,
      tax: 7200,
      total: 97215,
    });
    expect(calculatePricing(1006)).toEqual({
      subtotal: 1006,
      serviceFee: 15,
      tax: 80,
      total: 1101,
    });
  });

  it('counts nights with ceil, min 1', () => {
    expect(countNights(d('2027-01-10'), d('2027-01-12'))).toBe(2);
    expect(countNights(d('2027-01-10T14:00:00Z'), d('2027-01-11T11:00:00Z'))).toBe(1);
    expect(countNights(d('2027-01-10T00:00:00Z'), d('2027-01-12T01:00:00Z'))).toBe(3);
  });

  it('rejects checkOut <= checkIn and more than 30 nights', () => {
    expect(() => countNights(d('2027-01-10'), d('2027-01-10'))).toThrow(BadRequestException);
    expect(() => countNights(d('2027-01-10'), d('2027-01-09'))).toThrow(BadRequestException);
    expect(countNights(d('2027-01-01'), d('2027-01-31'))).toBe(30);
    expect(() => countNights(d('2027-01-01'), d('2027-02-01'))).toThrow(BadRequestException);
  });

  it('allows check-in today but not yesterday', () => {
    const now = d('2027-01-10T15:00:00Z');
    expect(() => assertCheckInNotPast(d('2027-01-10'), now)).not.toThrow();
    expect(() => assertCheckInNotPast(d('2027-01-09'), now)).toThrow(BadRequestException);
  });

  it('quotes a nightly stay', () => {
    const q = quoteStay({
      checkIn: d('2027-01-10'),
      checkOut: d('2027-01-13'),
      nightlyPrice: 45000,
    });
    expect(q).toMatchObject({
      nights: 3,
      hours: null,
      subtotal: 135000,
      tax: 10800,
      total: 145815,
    });
  });

  it('quotes a pensão hourly stay and derives checkOut', () => {
    const q = quoteStay({
      checkIn: d('2027-01-10T20:00:00Z'),
      hours: 4,
      hourlyPrices: [
        { duration: 2, price: 15000 },
        { duration: 4, price: 25000 },
      ],
    });
    expect(q.subtotal).toBe(25000);
    expect(q.total).toBe(25000 + 15 + 2000);
    expect(q.checkOut.toISOString()).toBe('2027-01-11T00:00:00.000Z');
  });

  it('rejects unknown hourly durations, missing checkOut and missing room', () => {
    expect(() =>
      quoteStay({ checkIn: d('2027-01-10'), hours: 3, hourlyPrices: [{ duration: 2, price: 1 }] }),
    ).toThrow(BadRequestException);
    expect(() => quoteStay({ checkIn: d('2027-01-10'), nightlyPrice: 1 })).toThrow(
      BadRequestException,
    );
    expect(() => quoteStay({ checkIn: d('2027-01-10'), checkOut: d('2027-01-11') })).toThrow(
      BadRequestException,
    );
  });
});
