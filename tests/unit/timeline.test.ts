import { describe, expect, it } from 'vitest';
import {
  buildTimeline,
  filterTimeline,
  positionFor,
} from '../../src/lib/visualizations/timeline';

const calls = [
  {
    id: 'later',
    data: {
      title: 'Later',
      track: 'later',
      deadlines: [
        {
          id: 'submit',
          label: 'Submit',
          at: '2027-02-01T23:59:00-12:00',
          kind: 'submission',
          status: 'published',
          provenanceUrl: 'https://example.org',
        },
      ],
    },
  },
  {
    id: 'earlier',
    data: {
      title: 'Earlier',
      track: 'earlier',
      deadlines: [
        {
          id: 'submit',
          label: 'Submit',
          at: '2026-12-01T23:59:00-12:00',
          kind: 'submission',
          status: 'published',
          provenanceUrl: 'https://example.org',
        },
      ],
    },
  },
];

describe('deadline timeline', () => {
  it('orders lanes by their first milestone and positions marks in the shared domain', () => {
    const model = buildTimeline(calls, new Date('2026-11-19T00:00:00Z'));
    expect(model.lanes.map((lane) => lane.id)).toEqual(['earlier', 'later']);
    expect(
      model.marks.every((mark) => mark.position >= 0 && mark.position <= 100),
    ).toBe(true);
    expect(model.marks.map((mark) => mark.track)).toEqual(['earlier', 'later']);
    expect(positionFor('2025-01-01T00:00:00Z', model.domain)).toBe(0);
    expect(model.ticks).toHaveLength(4);
    expect(model.lanes.map((lane) => lane.id)).toEqual(['earlier', 'later']);
  });

  it('filters by track and returns an intentional empty result', () => {
    const model = buildTimeline(calls, new Date('2026-11-19T00:00:00Z'));
    expect(filterTimeline(model, { track: 'earlier' }).marks).toHaveLength(1);
    expect(filterTimeline(model, { track: 'missing' }).marks).toHaveLength(0);
  });

  it('returns an intentional empty model before any dates are available', () => {
    expect(buildTimeline([])).toEqual({
      domain: { start: 0, end: 0 },
      lanes: [],
      marks: [],
      ticks: [],
    });
  });
});
