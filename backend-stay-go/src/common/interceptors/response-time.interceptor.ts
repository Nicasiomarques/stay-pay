import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class ResponseTimeInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ResponseTimeInterceptor.name);
  private readonly SLOW_REQUEST_THRESHOLD = 1000; // 1 second

  intercept(context: ExecutionContext, next: CallHandler<unknown>): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const requestId = request.requestId || 'unknown';

    const now = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - now;
          response.setHeader('X-Response-Time', `${duration}ms`);

          if (duration > this.SLOW_REQUEST_THRESHOLD) {
            this.logger.warn(
              `Slow request detected - Request ID: ${requestId}, Duration: ${duration}ms, ${request.method} ${request.url}`,
            );
          }
        },
      }),
    );
  }
}
