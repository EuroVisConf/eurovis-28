export interface TimelineDomain {
  start: number;
  end: number;
}
export interface TimelineMark {
  id: string;
  callId: string;
  track: string;
  label: string;
  at: string;
  kind: string;
  status: string;
  referenceYear?: number;
  position: number;
  isPast: boolean;
}
export interface TimelineTick {
  label: string;
  position: number;
}
export interface TimelineMonth {
  label: string;
  position: number;
  /** Quarter start (Jan, Apr, Jul, Oct): shown at every zoom level. */
  major: boolean;
}
export type TrackCategory = 'track' | 'award';
export interface TimelineLane {
  id: string;
  title: string;
  nextAt: number;
  category: TrackCategory;
}
/** A labelled vertical rule (today, conference start). */
export interface TimelineRule {
  label: string;
  position: number;
}
export interface TimelineModel {
  domain: TimelineDomain;
  lanes: TimelineLane[];
  marks: TimelineMark[];
  ticks: TimelineTick[];
  months: TimelineMonth[];
  today: TimelineRule | null;
  conference: TimelineRule | null;
}
export interface TimelineOptions {
  /** Conference start (YYYY-MM-DD); the rule is omitted without it. */
  conference?: { startDate?: string; label: string };
  /** Track id → category; unknown tracks count as official tracks. */
  categories?: Record<string, TrackCategory>;
}

interface CallInput {
  id: string;
  data: {
    title: string;
    track: string;
    deadlines: Array<{
      id: string;
      label: string;
      at: string;
      kind: string;
      status: string;
      referenceYear?: number;
    }>;
  };
}

export function positionFor(value: string, domain: TimelineDomain): number {
  const position =
    ((new Date(value).valueOf() - domain.start) /
      Math.max(1, domain.end - domain.start)) *
    100;
  return Math.max(0, Math.min(100, position));
}

export function buildTimeline(
  calls: CallInput[],
  now = new Date(),
  options: TimelineOptions = {},
): TimelineModel {
  const values = calls.flatMap((call) =>
    call.data.deadlines.map((deadline) => new Date(deadline.at).valueOf()),
  );
  if (!values.length)
    return {
      domain: { start: 0, end: 0 },
      lanes: [],
      marks: [],
      ticks: [],
      months: [],
      today: null,
      conference: null,
    };
  const conferenceStart = options.conference?.startDate
    ? new Date(`${options.conference.startDate}T00:00:00Z`).valueOf()
    : undefined;
  const anchors = [
    ...values,
    now.valueOf(),
    ...(conferenceStart === undefined ? [] : [conferenceStart]),
  ];
  const month = 1000 * 60 * 60 * 24 * 30;
  const domain = {
    start: Math.min(...anchors) - month * 0.6,
    end: Math.max(...anchors) + month * 0.6,
  };
  const today = {
    label: 'Today',
    position: positionFor(now.toISOString(), domain),
  };
  const conference =
    conferenceStart === undefined || !options.conference
      ? null
      : {
          label: options.conference.label,
          position: positionFor(
            new Date(conferenceStart).toISOString(),
            domain,
          ),
        };
  const categoryOf = (track: string): TrackCategory =>
    options.categories?.[track] ?? 'track';
  const ticks = Array.from({ length: 4 }, (_, index) => {
    const value = domain.start + ((domain.end - domain.start) * index) / 3;
    return {
      position: (index / 3) * 100,
      label: new Intl.DateTimeFormat('en-GB', {
        month: 'short',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(value)),
    };
  });
  const marks = calls
    .flatMap((call) =>
      call.data.deadlines.map((deadline) => ({
        ...deadline,
        id: `${call.id}-${deadline.id}`,
        callId: call.id,
        track: call.data.track,
        position: positionFor(deadline.at, domain),
        isPast: new Date(deadline.at).valueOf() < now.valueOf(),
      })),
    )
    .sort((a, b) => new Date(a.at).valueOf() - new Date(b.at).valueOf());
  const lanes = calls
    .map((call) => {
      const eligible = call.data.deadlines.filter(
        (item) =>
          item.status === 'published' &&
          item.kind === 'submission' &&
          new Date(item.at) >= now,
      );
      return {
        id: call.data.track,
        title: call.data.title.replace('Call for ', ''),
        nextAt: eligible.length
          ? Math.min(...eligible.map((item) => new Date(item.at).valueOf()))
          : Number.POSITIVE_INFINITY,
        category: categoryOf(call.data.track),
      };
    })
    .sort(
      (a, b) =>
        Number(a.category === 'award') - Number(b.category === 'award') ||
        a.nextAt - b.nextAt,
    );
  return {
    domain,
    lanes,
    marks,
    ticks,
    months: monthTicks(domain),
    today,
    conference,
  };
}

export function monthTicks(domain: TimelineDomain): TimelineMonth[] {
  const months: TimelineMonth[] = [];
  const cursor = new Date(domain.start);
  cursor.setUTCDate(1);
  cursor.setUTCHours(0, 0, 0, 0);
  if (cursor.valueOf() < domain.start)
    cursor.setUTCMonth(cursor.getUTCMonth() + 1);
  while (cursor.valueOf() <= domain.end) {
    const month = cursor.getUTCMonth();
    months.push({
      label: new Intl.DateTimeFormat('en-GB', {
        month: 'short',
        ...(month === 0 ? { year: 'numeric' } : {}),
        timeZone: 'UTC',
      }).format(cursor),
      position: positionFor(cursor.toISOString(), domain),
      major: month % 3 === 0,
    });
    cursor.setUTCMonth(month + 1);
  }
  return months;
}

export function filterTimeline(
  model: TimelineModel,
  filters: { track?: string; kind?: string; status?: string },
): TimelineModel {
  const marks = model.marks.filter(
    (mark) =>
      (!filters.track || mark.track === filters.track) &&
      (!filters.kind || mark.kind === filters.kind) &&
      (!filters.status || mark.status === filters.status),
  );
  const visible = new Set(marks.map((mark) => mark.track));
  return {
    ...model,
    marks,
    lanes: model.lanes.filter((lane) => visible.has(lane.id)),
  };
}
