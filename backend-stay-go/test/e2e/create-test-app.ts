import { Test, TestingModuleBuilder } from '@nestjs/testing';
import { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from '../../src/app.module';
import { configureApp } from '../../src/app.setup';

/** Webhook secret used by the e2e tests (set before the app reads it). */
export const E2E_WEBHOOK_SECRET = 'e2e-webhook-secret';

/**
 * Boots the real AppModule with the same HTTP pipeline as main.ts (prefix /api, URI version v1,
 * validation, error filter, raw body). `configure` can override providers (test doubles). Needs DATABASE_URL pointing at a migrated + seeded DB.
 */
export async function createTestApp(
  configure: (builder: TestingModuleBuilder) => TestingModuleBuilder = (b) => b,
): Promise<NestExpressApplication> {
  process.env.PAYMENTS_WEBHOOK_SECRET = E2E_WEBHOOK_SECRET;
  const moduleRef = await configure(Test.createTestingModule({ imports: [AppModule] })).compile();
  const app = moduleRef.createNestApplication<NestExpressApplication>({
    rawBody: true,
    logger: false,
  });
  configureApp(app);
  await app.init();
  return app;
}

/** Unique suffix so repeated runs against the same database do not collide. */
export const uniq = () => `${Date.now()}${Math.floor(Math.random() * 1e6)}`;
