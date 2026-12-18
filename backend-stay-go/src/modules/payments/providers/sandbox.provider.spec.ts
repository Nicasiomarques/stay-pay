import { UnauthorizedException } from '@nestjs/common';
import { PaymentMethod, PaymentTransactionStatus } from '@generated/prisma/client';
import { SandboxPaymentProvider } from './sandbox.provider';
import { PaymentProviderRegistry } from './payment-provider.registry';
import { signWebhookBody } from './webhook-signature';

const created = new Date('2027-01-01T10:00:00Z');
const snapshot = (over: Record<string, unknown> = {}) => ({
  reference: 'PAY-1',
  providerReference: 'SBX-PAY-1',
  method: PaymentMethod.MOBILE_MONEY,
  amount: 100,
  status: PaymentTransactionStatus.PENDING,
  phoneNumber: '+244923456789',
  createdAt: created,
  ...over,
});

describe('SandboxPaymentProvider', () => {
  const at = (ms: number) => new SandboxPaymentProvider(() => new Date(created.getTime() + ms));

  it('card succeeds immediately, mobile money starts PENDING', async () => {
    const p = new SandboxPaymentProvider();
    const input = { reference: 'PAY-1', amount: 100, currency: 'AOA' };
    expect((await p.createPayment({ ...input, method: PaymentMethod.CARD })).status).toBe(
      'SUCCEEDED',
    );
    const mm = await p.createPayment({
      ...input,
      method: PaymentMethod.MOBILE_MONEY,
      phoneNumber: '+244923456789',
    });
    expect(mm).toMatchObject({ status: 'PENDING', checkoutUrl: null });
  });

  it('mobile money settles after 5 s; numbers ending 0000 are declined', async () => {
    expect((await at(4999).getStatus(snapshot())).status).toBe('PENDING');
    expect((await at(5000).getStatus(snapshot())).status).toBe('SUCCEEDED');
    expect(await at(6000).getStatus(snapshot({ phoneNumber: '+244923450000' }))).toEqual({
      status: 'FAILED',
      failureReason: 'Pagamento recusado',
    });
  });

  it('refunds only succeeded payments', async () => {
    const p = new SandboxPaymentProvider();
    await expect(p.refund(snapshot({ status: 'SUCCEEDED' }))).resolves.toEqual({
      status: 'REFUNDED',
    });
    await expect(p.refund(snapshot())).rejects.toThrow();
  });

  it('verifies webhook HMAC over the raw body', () => {
    process.env.PAYMENTS_WEBHOOK_SECRET = 'test-secret';
    const p = new SandboxPaymentProvider();
    const body = Buffer.from(JSON.stringify({ reference: 'PAY-1', status: 'SUCCEEDED' }));
    const sig = signWebhookBody(body, 'test-secret');
    expect(p.verifyWebhook(body, sig)).toEqual({
      reference: 'PAY-1',
      status: 'SUCCEEDED',
      failureReason: null,
    });
    expect(p.verifyWebhook(body, `sha256=${sig}`).reference).toBe('PAY-1');
    expect(() => p.verifyWebhook(body, 'bad')).toThrow(UnauthorizedException);
    expect(() => p.verifyWebhook(Buffer.from(body.toString() + ' '), sig)).toThrow(
      UnauthorizedException,
    );
    delete process.env.PAYMENTS_WEBHOOK_SECRET;
    expect(() => p.verifyWebhook(body, sig)).toThrow(UnauthorizedException);
  });
});

describe('PaymentProviderRegistry', () => {
  it('defaults to sandbox', () => {
    expect(new PaymentProviderRegistry({}).active.name).toBe('sandbox');
  });

  it('refuses sandbox in production unless explicitly allowed', () => {
    expect(() => new PaymentProviderRegistry({ NODE_ENV: 'production' })).toThrow(/production/);
    expect(
      new PaymentProviderRegistry({ NODE_ENV: 'production', PAYMENTS_ALLOW_SANDBOX: 'true' })
        .activeName,
    ).toBe('sandbox');
  });

  it('rejects unknown providers', () => {
    expect(() => new PaymentProviderRegistry({ PAYMENTS_PROVIDER: 'nope' })).toThrow(
      /not supported/,
    );
  });
});
