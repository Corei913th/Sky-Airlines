const MS_PER_MINUTE = 60_000;

export const minutesLeft = (expiresAt: string, now: number) =>
  Math.ceil((Date.parse(expiresAt) - now) / MS_PER_MINUTE);
