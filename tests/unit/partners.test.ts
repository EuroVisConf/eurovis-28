import { describe, expect, it } from 'vitest';
import {
  hasValidLogoMetadata,
  partnerBandView,
  publishedPartners,
  type PartnerRecord,
} from '../../src/lib/partners';
import { partnerSchema } from '../../src/lib/partner-schema';

const record = (overrides: Partial<PartnerRecord>): PartnerRecord => ({
  id: 'example',
  name: 'Example',
  tier: 'supporter',
  website: 'https://example.org',
  state: 'draft',
  order: 10,
  ...overrides,
});

describe('partner presentation model', () => {
  it('never exposes draft or scheduled organizations', () => {
    const result = publishedPartners([
      record({ id: 'draft' }),
      record({ id: 'scheduled', state: 'scheduled' }),
      record({ id: 'live', state: 'published' }),
    ]);
    expect(result.map(({ id }) => id)).toEqual(['live']);
  });

  it('sorts published partners by tier then explicit order', () => {
    const result = publishedPartners([
      record({ id: 'silver', state: 'published', tier: 'silver', order: 1 }),
      record({
        id: 'partner-b',
        state: 'published',
        tier: 'partner',
        order: 20,
      }),
      record({
        id: 'partner-a',
        state: 'published',
        tier: 'partner',
        order: 5,
      }),
    ]);
    expect(result.map(({ id }) => id)).toEqual([
      'partner-a',
      'partner-b',
      'silver',
    ]);
  });

  it('requires complete positive logo metadata when a logo is supplied', () => {
    expect(hasValidLogoMetadata(record({ logo: '/logo.svg' }))).toBe(false);
    expect(
      hasValidLogoMetadata(
        record({
          logo: '/logo.svg',
          logoAlt: 'Example',
          logoWidth: 160,
          logoHeight: 80,
        }),
      ),
    ).toBe(true);
    expect(
      hasValidLogoMetadata(
        record({
          logo: '/logo.svg',
          logoAlt: 'Example',
          logoWidth: 0,
          logoHeight: 80,
        }),
      ),
    ).toBe(false);
    expect(hasValidLogoMetadata(record({}))).toBe(true);
  });

  it('rejects whitespace-only accessible and scheduled metadata in the real schema', () => {
    expect(
      partnerSchema.safeParse({
        name: 'Logo',
        tier: 'partner',
        website: 'https://example.org',
        logo: '/assets/images/partners/logo.svg',
        logoAlt: '   ',
        logoWidth: 100,
        logoHeight: 50,
        state: 'published',
        order: 1,
      }).success,
    ).toBe(false);
    expect(
      partnerSchema.safeParse({
        name: 'Soon',
        tier: 'supporter',
        website: 'https://example.org',
        state: 'scheduled',
        order: 1,
        expected: ' ',
        nextAction: { label: ' ', href: ' ' },
      }).success,
    ).toBe(false);
  });

  it('returns an honest pending view when no partners are published', () => {
    expect(partnerBandView([record({})])).toEqual({ kind: 'pending' });
    expect(partnerBandView([record({ state: 'published' })])).toMatchObject({
      kind: 'published',
      partners: [{ id: 'example' }],
    });
  });
});
