import { Logger, NotFoundException } from '@nestjs/common';
import { PaymentProvider } from './payment-provider.interface';
import { SandboxPaymentProvider } from './sandbox.provider';

/**
 * Holds the available payment providers and picks the active one from PAYMENTS_PROVIDER (default sandbox).
 * Refuses to start in production with the sandbox provider unless PAYMENTS_ALLOW_SANDBOX=true.
 * Registered with a factory in PaymentsModule, so it is built (and validated) at app start.
 */
export class PaymentProviderRegistry {
  private readonly logger = new Logger(PaymentProviderRegistry.name);
  private readonly providers = new Map<string, PaymentProvider>();
  readonly activeName: string;

  constructor(
    env: NodeJS.ProcessEnv = process.env,
    providers: PaymentProvider[] = [new SandboxPaymentProvider()],
  ) {
    providers.forEach((p) => this.providers.set(p.name, p));
    this.activeName = (env.PAYMENTS_PROVIDER || 'sandbox').trim();

    if (!this.providers.has(this.activeName)) {
      throw new Error(`PAYMENTS_PROVIDER "${this.activeName}" is not supported`);
    }
    if (this.activeName === 'sandbox') {
      if (env.NODE_ENV === 'production' && env.PAYMENTS_ALLOW_SANDBOX !== 'true') {
        throw new Error(
          'The sandbox payment provider cannot be used in production. ' +
            'Configure a real PAYMENTS_PROVIDER or set PAYMENTS_ALLOW_SANDBOX=true explicitly.',
        );
      }
      this.logger.warn('Using the SANDBOX payment provider: no real money is moved.');
    }
  }

  get active(): PaymentProvider {
    return this.providers.get(this.activeName)!;
  }

  /** Provider that handled a stored payment (by its `provider` column). */
  get(name: string): PaymentProvider {
    const provider = this.providers.get(name);
    if (!provider) {
      throw new NotFoundException('Fornecedor de pagamento desconhecido');
    }
    return provider;
  }
}
