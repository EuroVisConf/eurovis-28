import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = new URL('../../src/', import.meta.url).pathname;
const allowedFiles = new Set(['data/theme.ts', 'data/europe-coastline.ts']);
const literal =
  /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|:\s*(white|black)\b|\s(white|black)\s*(;|\)|$)/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(astro|css|ts)$/.test(name) ? [path] : [];
  });
}

describe('palette usage', () => {
  const sources = files(root)
    .map((path) => [relative(root, path), readFileSync(path, 'utf8')] as const)
    .filter(([path]) => !allowedFiles.has(path));

  it('uses no color literals outside the palette', () => {
    const offenders = sources.flatMap(([path, text]) =>
      text
        .split('\n')
        .map((line, index) => ({ line, index }))
        .filter(
          ({ line }) =>
            literal.test(line.replace(/white-space/g, '')) &&
            !line.includes('palette-exempt') &&
            !/href=|url\(#|aria-|id=/.test(line),
        )
        .map(({ line, index }) => `${path}:${index + 1}: ${line.trim()}`),
    );
    expect(offenders).toEqual([]);
  });

  it('never resets a utility border color with a colorless border shorthand', () => {
    const shorthand =
      /border(-left|-top|-bottom|-right)?:\s*[0-9.]+(rem|px)\s+solid\s*;/;
    const offenders = sources.flatMap(([path, text]) =>
      text
        .split('\n')
        .map((line, index) => ({ line, index }))
        .filter(({ line }) => shorthand.test(line))
        .map(({ index }) => `${path}:${index + 1}`),
    );
    expect(offenders).toEqual([]);
  });

  it('uses palette tokens instead of legacy --color-* variables', () => {
    const offenders = sources
      .filter(([, text]) => text.includes('--color-'))
      .map(([path]) => path);
    expect(offenders).toEqual([]);
  });
});
