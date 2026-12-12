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
      today: null,
      conference: null,
    });
  });

  it('marks today and the conference start inside the shared domain', () => {
    const now = new Date('2026-12-12T12:00:00Z');
    const model = buildTimeline(calls, now, {
      conference: {
        startDate: '2028-05-29',
        label: 'Conference · 29 May–2 June 2028',
      },
    });
    expect(model.today?.label).toBe('Today');
    expect(model.today?.position).toBeCloseTo(
      positionFor(now.toISOString(), model.domain),
    );
    expect(model.conference?.label).toBe('Conference · 29 May–2 June 2028');
    expect(model.conference?.position).toBeGreaterThan(90);
    expect(model.conference?.position).toBeLessThanOrEqual(100);
    expect(model.today!.position).toBeLessThan(model.conference!.position);
  });

  it('omits the conference line when no start date is configured', () => {
    const model = buildTimeline(calls, new Date('2026-11-19T00:00:00Z'), {
      conference: { label: 'Conference' },
    });
    expect(model.conference).toBeNull();
  });

  it('groups lanes: official tracks first, then awards and nominations', () => {
    const model = buildTimeline(calls, new Date('2026-11-19T00:00:00Z'), {
      categories: { earlier: 'award', later: 'track' },
    });
    expect(model.lanes.map((lane) => [lane.id, lane.category])).toEqual([
      ['later', 'track'],
      ['earlier', 'award'],
    ]);
  });
});
