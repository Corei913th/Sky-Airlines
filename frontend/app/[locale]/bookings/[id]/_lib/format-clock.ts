const SECONDS_PER_MINUTE = 60;

export function formatClock(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / SECONDS_PER_MINUTE);
  const seconds = (totalSeconds % SECONDS_PER_MINUTE).toString().padStart(2, '0');
  return `${minutes}:${seconds}`;
}
