import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { CallHandler, ExecutionContext, NestInterceptor } from '@nestjs/common';
import type { Request, Response } from 'express';
import { Observable } from 'rxjs';
import { LoggerService } from '../logger';

interface AuthenticatedRequest extends Request {
  user?: { id: string };
}

/**
 * Gives every request a correlation id, shared by all the logs it produces. It logs the request when it starts (`debug`: a request that
 * hangs or kills the process is still seen with `LOG_LEVEL=debug`) and one line when it ends: method, path, status and duration.
 * The query string and the body are never logged: they can carry tokens or passwords.
 */
// Polled by Docker every few seconds: logging it would bury the rest.
const HEALTH_PATH = '/health';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: LoggerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const http = context.switchToHttp();
    const request = http.getRequest<AuthenticatedRequest>();
    const response = http.getResponse<Response>();
    // Docker probes /health every few seconds: not worth a line.
    if (request.path === HEALTH_PATH) return next.handle();

    const correlationId = randomUUID();
    const userId = request.user?.id;
    const startedAt = Date.now();

    this.logger.debug(`Incoming Request: ${request.method} ${pathOf(request)}`, {
      correlationId,
      userId,
      ip: request.ip,
    });

    // The final status is only known once the response is sent, and that event does not run in this request's context.
    response.once('finish', () =>
      this.logEnd(request, response, { correlationId, userId }, startedAt),
    );

    // The handler runs when Nest subscribes, so the context must wrap that subscription, not the creation of the observable.
    return new Observable((subscriber) =>
      LoggerService.runWithContext({ correlationId, userId }, () =>
        next.handle().subscribe(subscriber),
      ),
    );
  }

  private logEnd(
    request: Request,
    response: Response,
    context: { correlationId: string; userId?: string },
    startedAt: number,
  ): void {
    const status = response.statusCode;
    const message = `${request.method} ${pathOf(request)} ${status}`;
    const data = { ...context, ip: request.ip, duration: `${Date.now() - startedAt}ms` };

    if (status >= 500) this.logger.error(message, undefined, data);
    else if (status >= 400) this.logger.warn(message, data);
    else this.logger.info(message, data);
  }
}

// Without the query string.
const pathOf = (request: Request): string => request.originalUrl.split('?')[0];
