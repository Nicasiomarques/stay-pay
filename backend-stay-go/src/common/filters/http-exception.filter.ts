import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { randomUUID } from 'crypto';

interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
  requestId?: string;
}

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    if (request.url.startsWith('/_next/')) {
      response.status(HttpStatus.NOT_FOUND).end();
      return;
    }

    const requestId = (request.headers['x-request-id'] as string) || randomUUID();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let errorCode = 'INTERNAL_SERVER_ERROR';
    let message = 'Erro interno do servidor';
    let details: Record<string, string[]> | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responseMessage =
          (exceptionResponse as { message?: string | string[] }).message || message;

        // Handle class-validator errors
        if (Array.isArray(responseMessage)) {
          details = this.extractValidationErrors(responseMessage);
          message = 'Erro de validação';
          errorCode = 'VALIDATION_ERROR';
        } else {
          message = responseMessage;
        }
      } else if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      }

      errorCode = this.getErrorCode(status);
    } else if (exception instanceof Error) {
      message = exception.message;
      this.logger.error(`Unhandled exception: ${exception.message}`, exception.stack);
    }

    const errorResponse: ErrorResponse = {
      error: {
        code: errorCode,
        message,
        ...(details && { details }),
      },
      requestId,
    };

    this.logger.error(
      `Request ${requestId} failed with status ${status}: ${message}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(status).json(errorResponse);
  }

  private getErrorCode(status: number): string {
    const statusToCode: Record<number, string> = {
      400: 'BAD_REQUEST',
      401: 'UNAUTHORIZED',
      403: 'FORBIDDEN',
      404: 'NOT_FOUND',
      409: 'CONFLICT',
      422: 'UNPROCESSABLE_ENTITY',
      429: 'TOO_MANY_REQUESTS',
      500: 'INTERNAL_SERVER_ERROR',
      503: 'SERVICE_UNAVAILABLE',
    };
    return statusToCode[status] || 'UNKNOWN_ERROR';
  }

  private extractValidationErrors(messages: string[]): Record<string, string[]> {
    const details: Record<string, string[]> = {};

    messages.forEach((msg) => {
      // Handle nested property paths like "amenities.0 must be a string"
      const match = msg.match(/(\w+(?:\.\w+)*)/);
      if (match) {
        const property = match[1];
        if (!details[property]) {
          details[property] = [];
        }
        details[property].push(msg.replace(`${property} `, ''));
      }
    });

    return details;
  }
}
