import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from '@common/filters/http-exception.filter';
import { RequestIdInterceptor } from '@common/interceptors/request-id.interceptor';
import { ResponseTimeInterceptor } from '@common/interceptors/response-time.interceptor';
import { LoggingInterceptor } from '@common/interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const port = process.env.PORT || 3000;

  // Enable CORS - Support wildcard (*) for development
  const allowedOriginsEnv = process.env.ALLOWED_ORIGINS || '';
  
  // Handle wildcard for development
  const isWildcard = allowedOriginsEnv === '*';
  const allowedOrigins = isWildcard ? '*' : allowedOriginsEnv.split(',').filter(Boolean);

  if (allowedOrigins === '*') {
    console.log('⚠️  CORS wildcard enabled - accepting all origins (development mode)');
  } else if (allowedOrigins.length === 0) {
    console.warn('⚠️  WARNING: ALLOWED_ORIGINS not set. CORS will block all requests.');
  }

  app.enableCors({
    origin: isWildcard ? true : (allowedOrigins.length > 0 ? allowedOrigins : false),
    methods: ['GET', 'OPTIONS', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // API Versioning
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // Global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  // Global interceptors
  app.useGlobalInterceptors(
    new RequestIdInterceptor(),
    new ResponseTimeInterceptor(),
    new LoggingInterceptor(),
  );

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
  console.log(`Rate limiting: ${isDevelopment ? 'disabled (development)' : 'enabled (production)'}`);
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
