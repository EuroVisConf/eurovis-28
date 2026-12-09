export interface ProgramContribution {
  id: string;
  title: string;
  authors: string[];
}
export interface ProgramSession {
  id: string;
  title: string;
  start: string;
  end: string;
  room: string;
  kind: string;
  contributions: string[];
  resolvedContributions: ProgramContribution[];
}
export interface ProgramDay {
  id: string;
  label: string;
  sessions: ProgramSession[];
}
interface SessionInput {
  id: string;
  data: Omit<ProgramSession, 'id' | 'resolvedContributions'>;
}
interface ContributionInput {
  id: string;
  data: { title: string; authors: string[] };
}

export function buildProgram(
  sessions: SessionInput[],
  contributions: ContributionInput[],
  timezone: string,
): ProgramDay[] {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const grouped = new Map<string, ProgramSession[]>();
  for (const entry of sessions) {
    if (new Date(entry.data.end) <= new Date(entry.data.start))
      throw new Error(`Session ${entry.id} must end after it starts.`);
    const id = formatter.format(new Date(entry.data.start));
    const daySessions = grouped.get(id) ?? [];
    const resolvedContributions = entry.data.contributions.map((id) => {
      const contribution = contributions.find((item) => item.id === id);
      if (!contribution)
        throw new Error(
          `Session ${entry.id} refers to unknown contribution ${id}.`,
        );
      return {
        id,
        title: contribution.data.title,
        authors: contribution.data.authors,
      };
    });
    daySessions.push({ id: entry.id, ...entry.data, resolvedContributions });
    grouped.set(id, daySessions);
  }
  return [...grouped]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([id, items]) => ({
      id,
      label: new Intl.DateTimeFormat('en-GB', {
        timeZone: timezone,
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }).format(new Date(items[0].start)),
      sessions: items.sort(
        (a, b) => new Date(a.start).valueOf() - new Date(b.start).valueOf(),
      ),
    }));
}

export function detectConflicts(days: ProgramDay[]) {
  const conflicts: Array<{ first: string; second: string; room: string }> = [];
  for (const day of days) {
    for (let index = 0; index < day.sessions.length; index += 1) {
      for (let next = index + 1; next < day.sessions.length; next += 1) {
        const first = day.sessions[index];
        const second = day.sessions[next];
        if (
          first.room === second.room &&
          new Date(second.start) < new Date(first.end)
        )
          conflicts.push({
            first: first.id,
            second: second.id,
            room: first.room,
          });
      }
    }
  }
  return conflicts;
}
