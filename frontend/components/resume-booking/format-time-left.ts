const MS_PER_MINUTE = 60_000;

export function formatTimeLeft(expiresAt: string, now: number): string {
  const minutes = Math.ceil((Date.parse(expiresAt) - now) / MS_PER_MINUTE);
  return `Tarif valable encore ${minutes} min`;
}
