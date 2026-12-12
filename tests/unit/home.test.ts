import { describe, expect, it } from 'vitest';
import {
  buildHomeMilestones,
  buildHomeStatus,
  buildNextPerTrack,
} from '../../src/lib/home';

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
    expect(
      buildHomeStatus(calls, new Date('2027-01-01T00:00:00Z'), 2028),
    ).toEqual({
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
      buildHomeStatus(calls, new Date('2027-01-01T00:00:00Z'), 2028),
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

describe('next important date per track', () => {
  const deadline = (
    id: string,
    at: string,
    status = 'published',
    referenceYear?: number,
  ) => ({
    id,
    label: id,
    at,
    status,
    ...(referenceYear ? { referenceYear } : {}),
  });
  const calls = [
    {
      id: 'full-papers',
      data: {
        title: 'Call for Full Papers',
        track: 'full-papers',
        deadlines: [
          deadline('past', '2026-11-01T23:59:00-12:00'),
          deadline('ref', '2026-12-20T23:59:00-12:00', 'reference', 2027),
          deadline('next', '2027-01-10T23:59:00-12:00'),
        ],
      },
    },
    {
      id: 'workshops',
      data: {
        title: 'Call for Workshops',
        track: 'workshops',
        deadlines: [
          deadline('ref', '2026-12-15T23:59:00-12:00', 'reference', 2027),
        ],
      },
    },
    {
      id: 'stars',
      data: {
        title: 'Call for STARs',
        track: 'stars',
        deadlines: [deadline('gone', '2026-10-01T23:59:00-12:00')],
      },
    },
  ];

  it('picks the next future date per track, preferring published over references, soonest first', () => {
    const rows = buildNextPerTrack(calls, new Date('2026-12-12T00:00:00Z'));
    expect(
      rows.map((row) => [
        row.callId,
        row.title,
        row.deadline?.id ?? null,
        row.statusLabel,
      ]),
    ).toEqual([
      ['workshops', 'Workshops', 'ref', '2027 planning reference'],
      ['full-papers', 'Full Papers', 'next', 'Published deadline'],
      ['stars', 'STARs', null, 'Next date to be announced'],
    ]);
  });
});
