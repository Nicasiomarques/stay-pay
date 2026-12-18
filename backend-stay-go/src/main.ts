import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { getJwtSecret } from '@config/jwt/jwt-secret';

async function bootstrap() {
  // Fail fast on a missing/example JWT secret (env is loaded by ConfigModule on import).
  getJwtSecret();

  // rawBody: payment webhooks verify the HMAC signature over the exact bytes received.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { rawBody: true });

  configureApp(app);

  const port = process.env.PORT || 3000;

  // Swagger configuration (development only)
  const isDevelopment = process.env.NODE_ENV !== 'production';

  if (isDevelopment) {
    const config = new DocumentBuilder()
      .setTitle('StayGo Hotels API')
      .setDescription('API para busca e detalhes de hotéis do StayGo')
      .setVersion('1.0')
      .addTag('health', 'Verificação de saúde da API')
      .addTag('hotels', 'Operações relacionadas a hotéis')
      .addTag('reviews', 'Operações relacionadas a avaliações')
      .addBearerAuth(
        {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          name: 'Authorization',
          description: 'Enter JWT token',
          in: 'header',
        },
        'JWT-auth',
      )
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup('docs', app, document);
    console.log(`Swagger documentation: http://localhost:${port}/docs`);
  }

  await app.listen(port);

  console.log(`Application is running on: http://localhost:${port}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Rate limiting: ${process.env.NODE_ENV === 'test' ? 'disabled (test)' : 'enabled'}`);
  if (isDevelopment) {
    console.log(`Swagger documentation: http://localhost:${port}/docs`);
  }

  // Graceful shutdown
  const shutdown = async (signal: string) => {
    console.log(`${signal} received. Shutting down gracefully...`);
    await app.close();
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

bootstrap();
