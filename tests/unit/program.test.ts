import { describe, expect, it } from 'vitest';
import {
  buildProgram,
  detectConflicts,
} from '../../src/lib/visualizations/program';

const sessions = [
  {
    id: 'a',
    data: {
      title: 'A',
      start: '2027-05-31T09:00:00+02:00',
      end: '2027-05-31T10:30:00+02:00',
      room: 'Main',
      kind: 'Talks',
      contributions: [],
    },
  },
  {
    id: 'b',
    data: {
      title: 'B',
      start: '2027-05-31T10:00:00+02:00',
      end: '2027-05-31T11:00:00+02:00',
      room: 'Main',
      kind: 'Talks',
      contributions: [],
    },
  },
];

describe('program normalization', () => {
  it('groups sessions into timezone-stable conference days', () => {
    const days = buildProgram(sessions, [], 'Europe/Berlin');
    expect(days).toHaveLength(1);
    expect(days[0].id).toBe('2027-05-31');
    expect(days[0].sessions.map((session) => session.id)).toEqual(['a', 'b']);
  });

  it('detects overlapping sessions in the same room', () => {
    expect(
      detectConflicts(buildProgram(sessions, [], 'Europe/Berlin')),
    ).toEqual([{ first: 'a', second: 'b', room: 'Main' }]);
  });

  it('rejects sessions that refer to an unknown contribution', () => {
    const withUnknown = [
      {
        ...sessions[0],
        data: { ...sessions[0].data, contributions: ['missing'] },
      },
    ];
    expect(() => buildProgram(withUnknown, [], 'Europe/Berlin')).toThrow(
      /missing/,
    );
  });
});
