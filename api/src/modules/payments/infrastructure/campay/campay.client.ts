import { ERROR_CODE, PAYMENT_ERROR } from '@sky-airlines/contracts';
import {
  BadGatewayException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
  UnprocessableEntityException,
} from '@nestjs/common';
import axios from 'axios';
import { ENV } from '@/config/env';
import { LoggerService } from '@/infrastructure/logger/logger';

const TIMEOUT_MS = 30_000;

export interface CamPayRefusal {
  message?: string;
  error_code?: string;
}

/** The HTTP calls to CamPay, authenticated by the app's permanent token. */
@Injectable()
export class CamPayClient {
  constructor(private readonly logger: LoggerService) {}

  // `null` for what CamPay does not know (404).
  get(path: string): Promise<unknown> {
    return this.call(() => axios.get<unknown>(this.url(path), this.options()));
  }

  // A 422 of ours when CamPay rejects the request (nothing was done), a 502 when the outcome is unknown.
  post(
    path: string,
    body: Record<string, string>,
    refusedFields?: (refusal: CamPayRefusal) => string[],
  ): Promise<unknown> {
    return this.call(
      () => axios.post<unknown>(this.url(path), body, this.options()),
      refusedFields,
    );
  }

  private url(path: string): string {
    if (!ENV.CAMPAY_TOKEN) {
      throw new ServiceUnavailableException({
        message: 'Payments are not available',
        data: { code: ERROR_CODE.PAYMENTS_UNAVAILABLE },
      });
    }
    return `${ENV.CAMPAY_BASE_URL}/api${path}`;
  }

  private options() {
    return { headers: { Authorization: `Token ${ENV.CAMPAY_TOKEN}` }, timeout: TIMEOUT_MS };
  }

  // The log keeps CamPay's reason and never the payer's data.
  private async call(
    request: () => Promise<{ data: unknown }>,
    refusedFields: (refusal: CamPayRefusal) => string[] = () => [],
  ): Promise<unknown> {
    try {
      return (await request()).data;
    } catch (error) {
      if (!axios.isAxiosError(error)) throw error;
      const status = error.response?.status;
      if (status === HttpStatus.NOT_FOUND) return null;
      const refusal = (error.response?.data ?? {}) as CamPayRefusal;
      this.logger.warn('CamPay request failed', {
        status,
        reason: refusal.message ?? error.message,
      });
      if (status === HttpStatus.BAD_REQUEST) {
        throw new UnprocessableEntityException({
          message: 'The payment provider refused the request',
          data: { code: PAYMENT_ERROR.PROVIDER_REFUSED, fields: refusedFields(refusal) },
        });
      }
      throw new BadGatewayException({
        message: 'Payment provider unavailable',
        data: { code: ERROR_CODE.PAYMENTS_UNAVAILABLE },
      });
    }
  }
}
