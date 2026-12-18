import { NestExpressApplication } from '@nestjs/platform-express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { HttpExceptionFilter } from '@common/filters/http-exception.filter';
import { RequestIdInterceptor } from '@common/interceptors/request-id.interceptor';
import { ResponseTimeInterceptor } from '@common/interceptors/response-time.interceptor';
import { LoggingInterceptor } from '@common/interceptors/logging.interceptor';

/**
 * HTTP pipeline shared by main.ts and the e2e tests (so tests exercise the real configuration).
 * The app must be created with `{ rawBody: true }` (payment webhooks verify the raw bytes).
 */
export function configureApp(app: NestExpressApplication): NestExpressApplication {
  // Express' default JSON limit is 100kb, which rejects avatar uploads (base64 data URLs up to
  // ~4.5MB, see UploadAvatarDto) with 413. rawBody stays available with useBodyParser.
  app.useBodyParser('json', { limit: '6mb' });

  // Behind a reverse proxy/load balancer the client IP comes from X-Forwarded-For; without this every
  // user would share one rate-limit bucket. TRUST_PROXY = number of proxy hops (0 = none; set 1 behind one proxy).
  app.set('trust proxy', Number(process.env.TRUST_PROXY ?? 0));

  // Parses the dashboard's HttpOnly auth cookies (read only with `X-Client: dashboard`, see auth-cookies.ts).
  app.use(cookieParser());

  // Security headers. API responses (e.g. images) may be read by the dashboard on another origin.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));

  // Enable CORS - Support wildcard (*) for development
  const allowedOriginsEnv = process.env.ALLOWED_ORIGINS || '';

  // Handle wildcard for development
  const isWildcard = allowedOriginsEnv === '*';
  const allowedOrigins = isWildcard ? '*' : allowedOriginsEnv.split(',').filter(Boolean);

  if (allowedOrigins === '*') {
    if (process.env.NODE_ENV === 'production') {
      console.warn('⚠️  ALLOWED_ORIGINS="*" in production: list the dashboard origin(s) instead.');
    }
    console.log('⚠️  CORS wildcard enabled - accepting all origins (development mode)');
  } else if (allowedOrigins.length === 0) {
    console.warn('⚠️  WARNING: ALLOWED_ORIGINS not set. CORS will block all requests.');
  }

  app.enableCors({
    origin: isWildcard ? true : allowedOrigins.length > 0 ? allowedOrigins : false,
    methods: ['GET', 'OPTIONS', 'POST', 'PUT', 'DELETE', 'PATCH'],
    // X-Client is deliberately not allowed cross-origin: cookie auth requires it (CSRF protection), and the
    // dashboard calls the API same-origin through its Next.js rewrite.
    allowedHeaders: ['Content-Type', 'Authorization'],
    // Never combine a reflected wildcard origin with credentials.
    credentials: !isWildcard,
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

  return app;
}
