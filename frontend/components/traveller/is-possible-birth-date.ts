// Not a calendar check beyond what `Date` rejects: the API holds the age rules for each seat.
export function isPossibleBirthDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  const valid = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
  return valid && value >= '1900-01-01' && value <= new Date().toISOString().slice(0, 10);
}
