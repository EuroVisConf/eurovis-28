import { describe, expect, it } from 'vitest';
import {
  isMeaningfulText,
  isValidAoEDeadline,
  isValidEditionYear,
  isValidReferenceYear,
} from '../../src/lib/content-validation';

describe('content validation rules', () => {
  it('accepts only exact 23:59 Anywhere on Earth deadline timestamps', () => {
    expect(isValidAoEDeadline('2027-04-29T23:59:00-12:00')).toBe(true);
    expect(isValidAoEDeadline('2027-04-29')).toBe(false);
    expect(isValidAoEDeadline('2027-04-29T23:59:00Z')).toBe(false);
    expect(isValidAoEDeadline('2027-02-30T23:59:00-12:00')).toBe(false);
  });

  it('requires meaningful scheduled actions and integer reference years', () => {
    expect(isMeaningfulText('   ')).toBe(false);
    expect(isMeaningfulText('Read the guidelines')).toBe(true);
    expect(isValidReferenceYear(2026)).toBe(true);
    expect(isValidReferenceYear(2026.5)).toBe(false);
  });

  it('keeps current editions aligned and references strictly historical', () => {
    expect(isValidEditionYear('current', 2028, 2028)).toBe(true);
    expect(isValidEditionYear('current', 2027, 2028)).toBe(false);
    expect(isValidEditionYear('reference', 2027, 2028)).toBe(true);
    expect(isValidEditionYear('reference', 2028, 2028)).toBe(false);
  });
});
