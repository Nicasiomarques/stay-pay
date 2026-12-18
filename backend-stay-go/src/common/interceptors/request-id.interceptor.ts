import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { randomUUID } from 'crypto';

@Injectable()
export class RequestIdInterceptor implements NestInterceptor {
  private readonly logger = new Logger(RequestIdInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler<unknown>): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();

    // Get or generate request ID
    const requestId = (request.headers['x-request-id'] as string) || randomUUID();

    // Add to response headers
    response.setHeader('X-Request-ID', requestId);
    request.requestId = requestId;

    this.logger.debug(`Request ID: ${requestId} for ${request.method} ${request.url}`);

    return next.handle();
  }
}
