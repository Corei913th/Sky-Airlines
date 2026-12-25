import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { ApiResponse } from '../responses/api-response';
import { LoggerService } from '@/infrastructure/logger/logger';
import { ENV } from '@/config/env';
import { NodeEnvironment } from '@/config/node-environment';
import { codeOfStatus } from './code-of-status';

/**
 * Global filter to catch all unhandled exceptions and format them as ApiResponse.
 * It ensures consistent error communication with API consumers.
 */
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: LoggerService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Une erreur interne est survenue sur le serveur.';
    let data: unknown = null;

    // Handle NestJS Built-in Exceptions (HTTP 4xx/5xx)
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse() as Record<string, unknown> | string;

      if (status === HttpStatus.BAD_REQUEST && typeof res === 'object' && !('data' in res)) {
        const validationMessage = res.message;
        message = 'Erreur de validation des données.';
        data = {
          errors: Array.isArray(validationMessage) ? validationMessage : res,
        };
      } else {
        message =
          typeof res === 'object'
            ? (res.message as string) || exception.message
            : exception.message;
        // An exception can carry data for the client, e.g. `new ConflictException({ message, data })`.
        if (typeof res === 'object' && 'data' in res) data = res.data;
      }
    }
    // Handle generic Errors
    else if (exception instanceof Error) {
      message = exception.message;
      // Express refuses some requests itself (body too large, bad encoding): that is the sender's error.
      const refused = (exception as { status?: unknown }).status;
      if (typeof refused === 'number' && refused >= 400 && refused < 500) status = refused;
    }

    // Mask internal error details in production
    const isProduction = ENV.NODE_ENV === NodeEnvironment.Production;
    if (status === HttpStatus.INTERNAL_SERVER_ERROR && isProduction) {
      message = 'Une erreur imprévue est survenue. Veuillez contacter le support.';
      data = null;
    }

    // Log the error for server-side tracking
    const path = request.url.split('?')[0];
    this.logger.error(
      `${request.method} ${path} - Error: ${message}`,
      exception instanceof Error ? exception.stack : String(exception),
      {
        statusCode: status,
        path,
        timestamp: new Date().toISOString(),
      },
    );

    // Send uniform response
    // A code the exception gave itself wins over the one of its status.
    const coded = { code: codeOfStatus(status), ...(data as object | null) };
    response.status(status).json(ApiResponse.error(message, coded));
  }
}
