import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { conference } from '../../src/data/conference';

// Yearly facts belong in src/data/conference.ts or Markdown, never in
// components, so a new edition only edits configuration and content.
const root = new URL('../../src/', import.meta.url).pathname;
const scanned = ['pages', 'components', 'layouts', 'lib', 'data/navigation.ts'];
const facts = [
  conference.city,
  String(conference.year),
  String(conference.year - 1),
  'Sorbonne',
];

function files(path: string): string[] {
  return statSync(path).isDirectory()
    ? readdirSync(path).flatMap((name) => files(join(path, name)))
    : /\.(astro|ts)$/.test(path)
      ? [path]
      : [];
}

describe('conference facts', () => {
  it('are not hardcoded in components, pages, layouts, lib or navigation', () => {
    const offenders = scanned
      .flatMap((entry) => files(join(root, entry)))
      .flatMap((path) =>
        readFileSync(path, 'utf8')
          .split('\n')
          .map((line, index) => ({ line, index }))
          .filter(({ line }) => facts.some((fact) => line.includes(fact)))
          .map(
            ({ index, line }) =>
              `${relative(root, path)}:${index + 1}: ${line.trim()}`,
          ),
      );
    expect(offenders).toEqual([]);
  });
});
