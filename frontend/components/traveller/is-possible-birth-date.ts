// A calendar date as the three boxes build it: year-month-day, e.g. 1990-03-07.
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const OLDEST_BIRTH_DATE = '1900-01-01';

// The API holds the age rules for each seat: here we only refuse dates that cannot exist.
export function isPossibleBirthDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  const exists = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
  const today = new Date().toISOString().slice(0, 10);
  return exists && value >= OLDEST_BIRTH_DATE && value <= today;
}
