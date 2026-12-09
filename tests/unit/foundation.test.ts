import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

const manifest = JSON.parse(
  await readFile(new URL('../../package.json', import.meta.url), 'utf8'),
);

describe('project foundation', () => {
  it('keeps the template private and GPL licensed', () => {
    expect(manifest.private).toBe(true);
    expect(manifest.license).toBe('GPL-3.0-or-later');
  });

  it('pins the supported runtime to Node 24', () => {
    expect(manifest.engines.node).toBe('>=24 <25');
  });

  it('provides the complete development and production workflow', () => {
    expect(Object.keys(manifest.scripts)).toEqual(
      expect.arrayContaining([
        'dev',
        'start',
        'check',
        'test',
        'test:unit',
        'build',
        'preview',
        'test:e2e',
        'lint',
        'format',
        'format:check',
      ]),
    );
  });
});
