import { describe, expect, it } from 'vitest';
import { buildHomeMilestones, buildHomeStatus } from '../../src/lib/home';

describe('homepage conference status', () => {
  it('never promotes a planning reference as the next EuroVis 2028 deadline', () => {
    const calls = [
      {
        id: 'papers',
        data: {
          track: 'papers',
          deadlines: [
            {
              id: 'old',
              label: '2027 paper submission',
              at: '2027-12-01T23:59:00-12:00',
              status: 'reference',
            },
          ],
        },
      },
    ];
    expect(buildHomeStatus(calls, new Date('2027-01-01T00:00:00Z'))).toEqual({
      kind: 'pending',
      label: '2028 dates are being prepared',
    });
  });

  it('returns the first future published milestone when one is confirmed', () => {
    const calls = [
      {
        id: 'papers',
        data: {
          track: 'papers',
          deadlines: [
            {
              id: 'current',
              label: 'Paper submission',
              at: '2028-02-01T23:59:00-12:00',
              status: 'published',
            },
          ],
        },
      },
    ];
    expect(
      buildHomeStatus(calls, new Date('2027-01-01T00:00:00Z')),
    ).toMatchObject({ kind: 'deadline', label: 'Paper submission' });
  });

  it('prioritizes confirmed milestones and derives each visible status label', () => {
    const calls = [
      {
        id: 'papers',
        data: {
          track: 'papers',
          deadlines: [
            {
              id: 'old',
              label: 'Old',
              at: '2027-02-01T23:59:00-12:00',
              status: 'reference',
              referenceYear: 2027,
            },
            {
              id: 'current',
              label: 'Current',
              at: '2028-03-01T23:59:00-12:00',
              status: 'published',
            },
          ],
        },
      },
    ];
    expect(
      buildHomeMilestones(calls).map((item) => [item.id, item.statusLabel]),
    ).toEqual([
      ['current', 'Published deadline'],
      ['old', '2027 planning reference'],
    ]);
  });
});
