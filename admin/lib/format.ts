import type { Money } from '@sky-airlines/contracts';

export function formatDate(
  date: Date | string | number | undefined,
  opts: Intl.DateTimeFormatOptions = {},
) {
  if (!date) return '';

  try {
    return new Intl.DateTimeFormat('en-US', {
      month: opts.month ?? 'long',
      day: opts.day ?? 'numeric',
      year: opts.year ?? 'numeric',
      ...opts,
    }).format(new Date(date));
  } catch {
    return '';
  }
}

export const money = ({ amount, currency }: Money, locale: string) =>
  new Intl.NumberFormat(locale, { style: 'currency', currency }).format(Number(amount));

export const dateTime = (value: string, locale: string) =>
  new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Douala',
  }).format(new Date(value));

// A flight's time is already the airport's local time: shown as it is, never shifted.
export const flightTime = (value: string, locale: string) =>
  new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${value}Z`));

// A date without a time (a birth date): no time zone to shift it.
export const calendarDay = (value: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value));

/** `2026-12-25` as `25/12`, under a chart's axis. */
export const shortDay = (day: string) => `${day.slice(8)}/${day.slice(5, 7)}`;
