import { HttpStatus } from '@nestjs/common';
import { ERROR_CODE, type ErrorCode } from '@sky-airlines/contracts';

const CODES: Partial<Record<number, ErrorCode>> = {
  [HttpStatus.BAD_REQUEST]: ERROR_CODE.VALIDATION_FAILED,
  [HttpStatus.UNAUTHORIZED]: ERROR_CODE.UNAUTHENTICATED,
  [HttpStatus.FORBIDDEN]: ERROR_CODE.FORBIDDEN,
  [HttpStatus.NOT_FOUND]: ERROR_CODE.NOT_FOUND,
  [HttpStatus.CONFLICT]: ERROR_CODE.CONFLICT,
  [HttpStatus.GONE]: ERROR_CODE.GONE,
  [HttpStatus.PAYLOAD_TOO_LARGE]: ERROR_CODE.PAYLOAD_TOO_LARGE,
  [HttpStatus.UNPROCESSABLE_ENTITY]: ERROR_CODE.REFUSED,
  [HttpStatus.TOO_MANY_REQUESTS]: ERROR_CODE.TOO_MANY_REQUESTS,
  [HttpStatus.BAD_GATEWAY]: ERROR_CODE.UNAVAILABLE,
  [HttpStatus.SERVICE_UNAVAILABLE]: ERROR_CODE.UNAVAILABLE,
};

export const codeOfStatus = (status: number): ErrorCode =>
  CODES[status] ?? (status < 500 ? ERROR_CODE.REFUSED : ERROR_CODE.INTERNAL_ERROR);
