import { describe, expect, it } from 'vitest';
import {
  assertScheduledMetadata,
  isProductionVisible,
} from '../../src/lib/content-state';

describe('content publication states', () => {
  it('excludes only drafts from production', () => {
    expect(isProductionVisible('draft')).toBe(false);
    expect(isProductionVisible('scheduled')).toBe(true);
    expect(isProductionVisible('published')).toBe(true);
  });

  it('rejects scheduled content without expectation and next action', () => {
    expect(() => assertScheduledMetadata({ state: 'scheduled' })).toThrow(
      /expected/i,
    );
    expect(() =>
      assertScheduledMetadata({ state: 'scheduled', expected: 'Spring' }),
    ).toThrow(/next action/i);
  });
});
