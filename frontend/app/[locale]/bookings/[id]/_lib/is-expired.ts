export const isExpired = (expiresAt: string | null, marginMs = 0) =>
  expiresAt !== null && Date.parse(expiresAt) - marginMs <= Date.now();
