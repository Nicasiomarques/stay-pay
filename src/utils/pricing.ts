export const PRICING = {
  SERVICE_FEE: 15,
  TAX_RATE: 0.08,
} as const;

/**
 * Calculate booking total with service fee and tax
 * @param subtotal - The base price (nights * room price or hourly price)
 * @param includeServiceFee - Whether to include service fee (default: true)
 * @returns Total price including service fee and tax
 */
export function calculateBookingTotal(
  subtotal: number,
  includeServiceFee: boolean = true
): number {
  const tax = Math.round(subtotal * PRICING.TAX_RATE);
  const fee = includeServiceFee ? PRICING.SERVICE_FEE : 0;
  return subtotal + fee + tax;
}

export interface PriceBreakdownValues {
  subtotal: number;
  serviceFee: number;
  tax: number;
  total: number;
}

/**
 * Local price estimate (same constants as the server). The server always
 * recalculates the final price when the booking is created.
 */
export function estimatePriceBreakdown(subtotal: number): PriceBreakdownValues {
  const tax = Math.round(subtotal * PRICING.TAX_RATE);
  return { subtotal, serviceFee: PRICING.SERVICE_FEE, tax, total: subtotal + PRICING.SERVICE_FEE + tax };
}
