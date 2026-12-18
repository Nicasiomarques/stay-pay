import { Module } from '@nestjs/common';
import { PrismaModule } from '@config/prisma/prisma.module';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { PaymentSettlementService } from './payment-settlement.service';
import { PaymentProviderRegistry } from './providers/payment-provider.registry';

@Module({
  imports: [PrismaModule],
  controllers: [PaymentsController],
  providers: [
    // Built at boot: throws (app refuses to start) on an unknown provider or sandbox in production.
    { provide: PaymentProviderRegistry, useFactory: () => new PaymentProviderRegistry() },
    PaymentSettlementService,
    PaymentsService,
  ],
  exports: [PaymentSettlementService, PaymentProviderRegistry],
})
export class PaymentsModule {}
