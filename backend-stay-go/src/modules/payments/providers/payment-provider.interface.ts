import { PaymentMethod, PaymentTransactionStatus } from '@generated/prisma/client';

export interface CreateProviderPaymentInput {
  reference: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  phoneNumber?: string | null;
  description?: string;
}

export interface ProviderPaymentResult {
  status: PaymentTransactionStatus;
  providerReference: string | null;
  checkoutUrl: string | null;
  failureReason: string | null;
}

/** Snapshot of a stored payment that a provider needs to query or refund it. */
export interface ProviderPaymentSnapshot {
  reference: string;
  providerReference: string | null;
  method: PaymentMethod;
  amount: number;
  status: PaymentTransactionStatus;
  phoneNumber: string | null;
  createdAt: Date;
}

export interface ProviderStatusResult {
  status: PaymentTransactionStatus;
  failureReason: string | null;
}

export interface WebhookEvent {
  reference: string;
  status: PaymentTransactionStatus;
  failureReason: string | null;
}

/**
 * A payment gateway (sandbox, Multicaixa Express, Unitel Money, ...).
 * Card data never reaches StayGo: card payments use the provider's hosted checkout (checkoutUrl).
 */
export interface PaymentProvider {
  readonly name: string;
  createPayment(input: CreateProviderPaymentInput): Promise<ProviderPaymentResult>;
  getStatus(payment: ProviderPaymentSnapshot): Promise<ProviderStatusResult>;
  refund(payment: ProviderPaymentSnapshot): Promise<{ status: PaymentTransactionStatus }>;
  /** Verifies the signature over the raw body; returns the parsed event or throws UnauthorizedException. */
  verifyWebhook(rawBody: Buffer, signature: string | undefined): WebhookEvent;
}

export const PAYMENT_PROVIDERS = Symbol('PAYMENT_PROVIDERS');
