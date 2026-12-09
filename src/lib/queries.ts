import type { ContentState } from './content-state';

interface EntryLike {
  id: string;
  data: { state: ContentState; order?: number };
}

export function visibleEntries<T extends EntryLike>(
  entries: T[],
  production = import.meta.env.PROD,
): T[] {
  return entries
    .filter((entry) => !production || entry.data.state !== 'draft')
    .sort((a, b) => (a.data.order ?? 100) - (b.data.order ?? 100));
}

interface CallLike {
  id: string;
  data: {
    track: string;
    deadlines: Array<{
      id: string;
      label: string;
      at: string;
      status: string;
      [key: string]: unknown;
    }>;
  };
}

export function upcomingDeadlines<T extends CallLike>(
  calls: T[],
  now = new Date(),
  options: { includeReferences?: boolean } = {},
) {
  return calls
    .flatMap((call) =>
      call.data.deadlines.map((deadline) => ({
        ...deadline,
        callId: call.id,
        track: call.data.track,
      })),
    )
    .filter(
      (deadline) =>
        (options.includeReferences || deadline.status === 'published') &&
        new Date(deadline.at).valueOf() >= now.valueOf(),
    )
    .sort((a, b) => new Date(a.at).valueOf() - new Date(b.at).valueOf());
}
