export const PayOutcomeKind = {
  WAITING: 'waiting',
  PHONE_REFUSED: 'phone-refused',
  OTHER_METHOD: 'other-method',
  EXPIRED: 'expired',
  ERROR: 'error',
} as const;
export type PayOutcomeKind = (typeof PayOutcomeKind)[keyof typeof PayOutcomeKind];

export type PayOutcome =
  | { kind: typeof PayOutcomeKind.WAITING; notice?: string }
  | { kind: typeof PayOutcomeKind.PHONE_REFUSED }
  | { kind: typeof PayOutcomeKind.OTHER_METHOD }
  | { kind: typeof PayOutcomeKind.EXPIRED }
  | { kind: typeof PayOutcomeKind.ERROR; message: string };
