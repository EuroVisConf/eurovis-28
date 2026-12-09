export function isMeaningfulText(value: string): boolean {
  return value.trim().length > 0;
}

export function isValidReferenceYear(value: number): boolean {
  return Number.isInteger(value) && value >= 1990 && value <= 2200;
}

export function isValidEditionYear(
  status: 'current' | 'reference',
  editionYear: number,
  conferenceYear: number,
): boolean {
  if (!Number.isInteger(editionYear)) return false;
  return status === 'current'
    ? editionYear === conferenceYear
    : editionYear < conferenceYear;
}

export function isValidAoEDeadline(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})T23:59:00-12:00$/.exec(value);
  if (!match) return false;
  const [, year, month, day] = match;
  const probe = new Date(`${year}-${month}-${day}T12:00:00Z`);
  return (
    probe.getUTCFullYear() === Number(year) &&
    probe.getUTCMonth() + 1 === Number(month) &&
    probe.getUTCDate() === Number(day)
  );
}
