import { BadRequestException } from '@nestjs/common';

/** Same constants as src/utils/pricing.ts in the mobile app. Server is the source of truth. */
export const PRICING = {
  SERVICE_FEE: 15,
  TAX_RATE: 0.08,
  CURRENCY: 'AOA' as const,
  MAX_NIGHTS: 30,
};

const DAY_MS = 24 * 60 * 60 * 1000;
const HOUR_MS = 60 * 60 * 1000;

export interface PriceBreakdown {
  subtotal: number;
  serviceFee: number;
  tax: number;
  total: number;
}

export function calculatePricing(subtotal: number): PriceBreakdown {
  const serviceFee = PRICING.SERVICE_FEE;
  const tax = Math.round(subtotal * PRICING.TAX_RATE);
  return { subtotal, serviceFee, tax, total: subtotal + serviceFee + tax };
}

/** Start of the current UTC day: check-in "today" is allowed. */
export function startOfToday(now: Date = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

export function parseDate(value: string | Date, field: string): Date {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new BadRequestException(`Data inválida: ${field}`);
  }
  return date;
}

export function assertCheckInNotPast(checkIn: Date, now: Date = new Date()): void {
  if (checkIn.getTime() < startOfToday(now).getTime()) {
    throw new BadRequestException('A data de check-in não pode estar no passado');
  }
}

/** Number of nights for a hotel stay; validates checkOut > checkIn and max 30 nights. */
export function countNights(checkIn: Date, checkOut: Date): number {
  const diff = checkOut.getTime() - checkIn.getTime();
  if (diff <= 0) {
    throw new BadRequestException('A data de check-out deve ser posterior ao check-in');
  }
  const nights = Math.max(1, Math.ceil(diff / DAY_MS));
  if (nights > PRICING.MAX_NIGHTS) {
    throw new BadRequestException(`A estadia máxima é de ${PRICING.MAX_NIGHTS} noites`);
  }
  return nights;
}

export function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * HOUR_MS);
}

export interface StayInput {
  checkIn: Date;
  checkOut?: Date;
  hours?: number;
  nightlyPrice?: number;
  hourlyPrices?: Array<{ duration: number; price: number }>;
}

export interface StayQuote extends PriceBreakdown {
  checkIn: Date;
  checkOut: Date;
  nights: number | null;
  hours: number | null;
}

/** Computes dates + price for a nightly hotel stay or a pensão hourly stay. */
export function quoteStay(input: StayInput): StayQuote {
  const { checkIn } = input;
  if (input.hours !== undefined && input.hours !== null) {
    const option = (input.hourlyPrices ?? []).find((p) => p.duration === input.hours);
    if (!option) {
      throw new BadRequestException('Duração por horas não disponível para este alojamento');
    }
    return {
      ...calculatePricing(option.price),
      checkIn,
      checkOut: addHours(checkIn, input.hours),
      nights: null,
      hours: input.hours,
    };
  }
  if (!input.checkOut) {
    throw new BadRequestException('A data de check-out é obrigatória');
  }
  if (input.nightlyPrice === undefined) {
    throw new BadRequestException('Selecione um quarto');
  }
  const nights = countNights(checkIn, input.checkOut);
  return {
    ...calculatePricing(nights * input.nightlyPrice),
    checkIn,
    checkOut: input.checkOut,
    nights,
    hours: null,
  };
}
