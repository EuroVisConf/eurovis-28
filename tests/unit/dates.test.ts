import { describe, expect, it } from 'vitest';
import {
  conferenceDateLabel,
  isAoE,
  sortMilestones,
} from '../../src/lib/dates';

describe('conference dates', () => {
  it('recognizes Anywhere on Earth timestamps', () => {
    expect(isAoE('2026-11-23T23:59:00-12:00')).toBe(true);
    expect(isAoE('2026-11-23T23:59:00Z')).toBe(false);
  });

  it('sorts milestones chronologically across year boundaries', () => {
    const result = sortMilestones([
      { id: 'later', at: '2027-01-02T23:59:00-12:00' },
      { id: 'earlier', at: '2026-12-02T23:59:00-12:00' },
    ]);
    expect(result.map((item) => item.id)).toEqual(['earlier', 'later']);
  });

  it('formats announced conference dates and safely falls back for incomplete dates', () => {
    expect(
      conferenceDateLabel({
        startDate: '2028-05-31',
        endDate: '2028-06-04',
        dateFallback: 'Dates to be announced',
      }),
    ).toBe('31 May–4 June 2028');
    expect(conferenceDateLabel({ dateFallback: 'Dates to be announced' })).toBe(
      'Dates to be announced',
    );
    expect(
      conferenceDateLabel({
        startDate: '2028-05-31',
        dateFallback: 'Dates to be announced',
      }),
    ).toBe('Dates to be announced');
  });
});
