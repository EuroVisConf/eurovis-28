import { describe, expect, it } from 'vitest';
import { normalizeBase, pathFor } from '../../src/lib/paths';

describe('base-safe paths', () => {
  it('prefixes internal routes for repository deployment', () => {
    expect(pathFor('/review/', '/eurovis-test/')).toBe('/eurovis-test/review/');
    expect(pathFor('/', '/eurovis-test/')).toBe('/eurovis-test/');
  });

  it('does not alter external, email, telephone, or fragment links', () => {
    for (const link of [
      'https://example.org',
      'mailto:hi@example.org',
      'tel:+431',
      '#content',
    ]) {
      expect(pathFor(link, '/web/')).toBe(link);
    }
  });

  it('normalizes missing and duplicate base slashes', () => {
    expect(normalizeBase('web')).toBe('/web/');
    expect(normalizeBase('//')).toBe('/');
  });

  it('does not apply the deployment base twice to an already based path', () => {
    expect(pathFor('/eurovis-test/calls/', '/eurovis-test/')).toBe(
      '/eurovis-test/calls/',
    );
  });
});
