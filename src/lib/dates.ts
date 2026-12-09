export interface DatedItem {
  id: string;
  at: string;
}
export interface ConferenceDateInput {
  startDate?: string;
  endDate?: string;
  dateFallback: string;
}

export function isAoE(value: string): boolean {
  return /T23:59(?::00)?-12:00$/.test(value);
}

export function parseConferenceDate(value: string): Date {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf()))
    throw new Error(`Invalid conference date: ${value}`);
  return date;
}

export function formatConferenceDate(value: string, locale = 'en-GB'): string {
  return new Intl.DateTimeFormat(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Etc/GMT+12',
  }).format(parseConferenceDate(value));
}

export function conferenceDateLabel(
  value: ConferenceDateInput,
  locale = 'en-GB',
): string {
  if (!value.startDate || !value.endDate) return value.dateFallback;
  const start = new Date(`${value.startDate}T12:00:00Z`);
  const end = new Date(`${value.endDate}T12:00:00Z`);
  if (Number.isNaN(start.valueOf()) || Number.isNaN(end.valueOf()))
    return value.dateFallback;
  const startLabel = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(start);
  const endLabel = new Intl.DateTimeFormat(locale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(end);
  return `${startLabel}–${endLabel}`;
}

export function sortMilestones<T extends DatedItem>(items: T[]): T[] {
  return [...items].sort(
    (a, b) =>
      parseConferenceDate(a.at).valueOf() - parseConferenceDate(b.at).valueOf(),
  );
}
