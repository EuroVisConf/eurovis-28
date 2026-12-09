import { describe, expect, it } from 'vitest';
import { upcomingDeadlines, visibleEntries } from '../../src/lib/queries';

describe('content queries', () => {
  it('removes drafts from production and preserves editorial order', () => {
    const entries = [
      { id: 'late', data: { state: 'published' as const, order: 20 } },
      { id: 'draft', data: { state: 'draft' as const, order: 1 } },
      { id: 'early', data: { state: 'scheduled' as const, order: 10 } },
    ];
    expect(visibleEntries(entries, true).map((entry) => entry.id)).toEqual([
      'early',
      'late',
    ]);
  });

  it('returns the next dated milestones across calls', () => {
    const calls = [
      {
        id: 'a',
        data: {
          track: 'a',
          deadlines: [
            {
              id: 'past',
              label: 'Past',
              at: '2026-01-01T23:59:00-12:00',
              status: 'published',
            },
          ],
        },
      },
      {
        id: 'b',
        data: {
          track: 'b',
          deadlines: [
            {
              id: 'next',
              label: 'Next',
              at: '2027-01-01T23:59:00-12:00',
              status: 'published',
            },
          ],
        },
      },
    ];
    expect(
      upcomingDeadlines(calls, new Date('2026-11-19T00:00:00Z'))[0].id,
    ).toBe('next');
  });

  it('does not treat historical planning references as current deadlines', () => {
    const calls = [
      {
        id: 'a',
        data: {
          track: 'a',
          deadlines: [
            {
              id: 'reference',
              label: 'Previous year',
              at: '2027-12-01T23:59:00-12:00',
              status: 'reference',
            },
            {
              id: 'current',
              label: 'Current',
              at: '2028-01-01T23:59:00-12:00',
              status: 'published',
            },
          ],
        },
      },
    ];
    expect(
      upcomingDeadlines(calls, new Date('2027-01-01T00:00:00Z')).map(
        (item) => item.id,
      ),
    ).toEqual(['current']);
    expect(
      upcomingDeadlines(calls, new Date('2027-01-01T00:00:00Z'), {
        includeReferences: true,
      }).map((item) => item.id),
    ).toEqual(['reference', 'current']);
  });
});
