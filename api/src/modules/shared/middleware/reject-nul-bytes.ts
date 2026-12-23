import { ERROR_CODE } from '@sky-airlines/contracts';
import type { NextFunction, Request, Response } from 'express';
import { ApiResponse } from '../responses/api-response';

const NUL = '\u0000';
const ENCODED_NUL = '%00';

// PostgreSQL cannot store a NUL byte: left through, it fails in the database and answers 500.
export function rejectNulBytes(req: Request, res: Response, next: NextFunction): void {
  if (req.originalUrl.includes(ENCODED_NUL) || holdsNul(req.body)) {
    const data = { code: ERROR_CODE.VALIDATION_FAILED };
    res.status(400).json(ApiResponse.error('Erreur de validation des données.', data));
    return;
  }
  next();
}

// A loop, not recursion: a deeply nested body must not overflow the stack.
function holdsNul(body: unknown): boolean {
  const pending = [body];
  while (pending.length > 0) {
    const value = pending.pop();
    if (typeof value === 'string' && value.includes(NUL)) return true;
    if (typeof value === 'object' && value !== null) {
      for (const [key, child] of Object.entries(value)) pending.push(key, child);
    }
  }
  return false;
}
