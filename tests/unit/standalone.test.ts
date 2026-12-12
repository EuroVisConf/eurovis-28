import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('../../src/', import.meta.url).pathname;
// The archive may link to each past edition's own website; nothing else may
// point back to an earlier year's site as a source.
const allowed = new Set(['data/archive.ts']);

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

describe('standalone site', () => {
  const sources = files(root)
    .map((path) => [relative(root, path), readFileSync(path, 'utf8')] as const)
    .filter(([path]) => !allowed.has(path));

  it('does not link to the 2027 site as a source', () => {
    expect(
      sources.filter(([, text]) => text.includes('eurovis27')).map(([p]) => p),
    ).toEqual([]);
  });

  it('has no provenance links in content contracts, content, or components', () => {
    expect(
      sources.filter(([, text]) => /provenance/i.test(text)).map(([p]) => p),
    ).toEqual([]);
  });
});

describe('markdown links', () => {
  it('uses no root-relative links in Markdown (they bypass pathFor under a subpath)', () => {
    const offenders = files(
      new URL('../../src/content/', import.meta.url).pathname,
    )
      .filter((path) => path.endsWith('.md'))
      .filter((path) => /\]\(\/[^)]*\)/.test(readFileSync(path, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
