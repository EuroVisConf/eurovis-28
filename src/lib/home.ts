import { upcomingDeadlines } from './queries';

interface HomeCall {
  id: string;
  data: {
    track: string;
    deadlines: Array<{
      id: string;
      label: string;
      at: string;
      status: string;
      referenceYear?: number;
      [key: string]: unknown;
    }>;
  };
}

export type HomeStatus =
  | { kind: 'deadline'; label: string; at: string }
  | { kind: 'pending'; label: string };

export function buildHomeStatus(
  calls: HomeCall[],
  now = new Date(),
  year = new Date().getFullYear() + 1,
): HomeStatus {
  const next = upcomingDeadlines(calls, now)[0];
  return next
    ? { kind: 'deadline', label: next.label, at: next.at }
    : { kind: 'pending', label: `${year} dates are being prepared` };
}

export function buildHomeMilestones(calls: HomeCall[]) {
  return calls
    .flatMap((call) =>
      call.data.deadlines.map((deadline) => ({
        ...deadline,
        callId: call.id,
        statusLabel:
          deadline.status === 'published'
            ? 'Published deadline'
            : `${deadline.referenceYear} planning reference`,
      })),
    )
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === 'published' ? -1 : 1;
      return new Date(a.at).valueOf() - new Date(b.at).valueOf();
    });
}

interface TitledCall extends HomeCall {
  data: HomeCall['data'] & { title: string };
}

export interface NextTrackDate {
  callId: string;
  title: string;
  deadline: HomeCall['data']['deadlines'][number] | null;
  statusLabel: string;
}

/**
 * The next known date for every call: the soonest future published deadline,
 * else the soonest future planning reference, else "to be announced".
 * Rows with a date come first, soonest first.
 */
export function buildNextPerTrack(
  calls: TitledCall[],
  now = new Date(),
): NextTrackDate[] {
  const soonest = (items: HomeCall['data']['deadlines']) =>
    items
      .filter((item) => new Date(item.at) >= now)
      .sort((a, b) => new Date(a.at).valueOf() - new Date(b.at).valueOf())[0];
  return calls
    .map((call) => {
      const deadlines = call.data.deadlines;
      const deadline =
        soonest(deadlines.filter((item) => item.status === 'published')) ??
        soonest(deadlines.filter((item) => item.status === 'reference')) ??
        null;
      return {
        callId: call.id,
        title: call.data.title.replace('Call for ', ''),
        deadline,
        statusLabel: !deadline
          ? 'Next date to be announced'
          : deadline.status === 'published'
            ? 'Published deadline'
            : `${deadline.referenceYear} planning reference`,
      };
    })
    .sort((a, b) => {
      if (!a.deadline || !b.deadline)
        return Number(!a.deadline) - Number(!b.deadline);
      return (
        new Date(a.deadline.at).valueOf() - new Date(b.deadline.at).valueOf()
      );
    });
}
