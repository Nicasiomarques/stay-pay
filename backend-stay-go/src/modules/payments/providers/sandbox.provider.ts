import { UnauthorizedException } from '@nestjs/common';
import { PaymentMethod, PaymentTransactionStatus } from '@generated/prisma/client';
import {
  CreateProviderPaymentInput,
  PaymentProvider,
  ProviderPaymentResult,
  ProviderPaymentSnapshot,
  ProviderStatusResult,
  WebhookEvent,
} from './payment-provider.interface';
import { isValidWebhookSignature } from './webhook-signature';

/** Mobile money payments in the sandbox settle this long after creation. */
export const SANDBOX_SETTLE_MS = 5000;
export const SANDBOX_DECLINED_SUFFIX = '0000';
const DECLINED = 'Pagamento recusado';

/**
 * Development/demo provider. Card → SUCCEEDED immediately. Mobile money → PENDING, then
 * SUCCEEDED when read >= 5 s after creation (FAILED for phone numbers ending in 0000).
 */
export class SandboxPaymentProvider implements PaymentProvider {
  readonly name = 'sandbox';

  constructor(private readonly clock: () => Date = () => new Date()) {}

  async createPayment(input: CreateProviderPaymentInput): Promise<ProviderPaymentResult> {
    const providerReference = `SBX-${input.reference}`;
    if (input.method === PaymentMethod.CARD) {
      return {
        status: PaymentTransactionStatus.SUCCEEDED,
        providerReference,
        checkoutUrl: null,
        failureReason: null,
      };
    }
    return {
      status: PaymentTransactionStatus.PENDING,
      providerReference,
      checkoutUrl: null,
      failureReason: null,
    };
  }

  async getStatus(payment: ProviderPaymentSnapshot): Promise<ProviderStatusResult> {
    if (payment.status !== PaymentTransactionStatus.PENDING) {
      return { status: payment.status, failureReason: null };
    }
    const elapsed = this.clock().getTime() - payment.createdAt.getTime();
    if (elapsed < SANDBOX_SETTLE_MS) {
      return { status: PaymentTransactionStatus.PENDING, failureReason: null };
    }
    if ((payment.phoneNumber ?? '').endsWith(SANDBOX_DECLINED_SUFFIX)) {
      return { status: PaymentTransactionStatus.FAILED, failureReason: DECLINED };
    }
    return { status: PaymentTransactionStatus.SUCCEEDED, failureReason: null };
  }

  async refund(payment: ProviderPaymentSnapshot): Promise<{ status: PaymentTransactionStatus }> {
    if (
      payment.status !== PaymentTransactionStatus.SUCCEEDED &&
      payment.status !== PaymentTransactionStatus.REFUNDED
    ) {
      throw new Error(`Sandbox: cannot refund payment in status ${payment.status}`);
    }
    return { status: PaymentTransactionStatus.REFUNDED };
  }

  verifyWebhook(rawBody: Buffer, signature: string | undefined): WebhookEvent {
    if (!isValidWebhookSignature(rawBody, signature, process.env.PAYMENTS_WEBHOOK_SECRET)) {
      throw new UnauthorizedException('Assinatura do webhook inválida');
    }
    let payload: { reference?: unknown; status?: unknown; failureReason?: unknown } | null;
    try {
      payload = JSON.parse(rawBody.toString('utf8'));
    } catch {
      throw new UnauthorizedException('Payload do webhook inválido');
    }
    const allowed: PaymentTransactionStatus[] = [
      PaymentTransactionStatus.SUCCEEDED,
      PaymentTransactionStatus.FAILED,
    ];
    const status = payload?.status as PaymentTransactionStatus;
    if (typeof payload?.reference !== 'string' || !allowed.includes(status)) {
      throw new UnauthorizedException('Payload do webhook inválido');
    }
    return {
      reference: payload.reference,
      status,
      failureReason: typeof payload.failureReason === 'string' ? payload.failureReason : null,
    };
  }
}
