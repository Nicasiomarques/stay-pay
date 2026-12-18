import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler<unknown>): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const requestId = request.requestId || 'unknown';
    const method = request.method;
    const url = request.url;
    const ip = request.ip;

    const startTime = Date.now();

    this.logger.log(
      `Incoming request - Request ID: ${requestId}, Method: ${method}, URL: ${url}, IP: ${ip}`,
    );

    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - startTime;
          const statusCode = response.statusCode;

          this.logger.log(
            `Request completed - Request ID: ${requestId}, Status: ${statusCode}, Duration: ${duration}ms`,
          );
        },
        error: (error) => {
          const duration = Date.now() - startTime;
          this.logger.error(
            `Request failed - Request ID: ${requestId}, Error: ${error.message}, Duration: ${duration}ms`,
          );
        },
      }),
    );
  }
}
