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
): HomeStatus {
  const next = upcomingDeadlines(calls, now)[0];
  return next
    ? { kind: 'deadline', label: next.label, at: next.at }
    : { kind: 'pending', label: '2028 dates are being prepared' };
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
