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
  provenanceUrl: string;
  position: number;
  isPast: boolean;
}
export interface TimelineTick {
  label: string;
  position: number;
}
export interface TimelineLane {
  id: string;
  title: string;
  nextAt: number;
}
export interface TimelineModel {
  domain: TimelineDomain;
  lanes: TimelineLane[];
  marks: TimelineMark[];
  ticks: TimelineTick[];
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
      provenanceUrl: string;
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
): TimelineModel {
  const values = calls.flatMap((call) =>
    call.data.deadlines.map((deadline) => new Date(deadline.at).valueOf()),
  );
  if (!values.length)
    return { domain: { start: 0, end: 0 }, lanes: [], marks: [], ticks: [] };
  const month = 1000 * 60 * 60 * 24 * 30;
  const domain = {
    start: Math.min(...values) - month * 0.6,
    end: Math.max(...values) + month * 0.6,
  };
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
      };
    })
    .sort((a, b) => a.nextAt - b.nextAt);
  return { domain, lanes, marks, ticks };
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
