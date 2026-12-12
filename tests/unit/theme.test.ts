import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import {
  palette,
  paletteTokens,
  resolveLogoView,
  theme,
  themeCss,
} from '../../src/data/theme';

describe('theme tokens', () => {
  it('emits the tiered EuroVis 2028 palette as CSS variables', () => {
    const css = themeCss();
    expect(css).toContain('--primary-900:#111b20');
    expect(css).toContain('--primary-700:#223540');
    expect(css).toContain('--primary-500:#436b80');
    expect(css).toContain('--primary-300:#7fafca');
    expect(css).toContain('--primary-100:#b1cfdf');
    expect(css).toContain('--primary-50:#e4eef4');
    expect(css).toContain('--accent-700:#806e89');
    expect(css).toContain('--accent-400:#b396be');
    expect(css).toContain('--accent-100:#d8d0dd');
    expect(css).toContain('--callout-700:#77674b');
    expect(css).toContain('--callout-400:#e8cb91');
    expect(css).toContain('--callout-100:#eae4d7');
    expect(css).toContain('--paper:#ffffff');
    expect(paletteTokens).toEqual(Object.keys(palette));
  });

  it('provides bg, text, border, fill and stroke utilities for every token and nothing else', () => {
    const utilities = readFileSync(
      new URL('../../src/styles/utilities.css', import.meta.url),
      'utf8',
    );
    for (const token of paletteTokens) {
      expect(utilities).toContain(
        `.bg-${token} {\n  background-color: var(--${token});`,
      );
      expect(utilities).toContain(
        `.text-${token} {\n  color: var(--${token});`,
      );
      expect(utilities).toContain(
        `.border-${token} {\n  border-color: var(--${token});`,
      );
      expect(utilities).toContain(`.fill-${token} {\n  fill: var(--${token});`);
      expect(utilities).toContain(
        `.stroke-${token} {\n  stroke: var(--${token});`,
      );
    }
    const used = [...utilities.matchAll(/var\(--([a-z0-9-]+)\)/g)].map(
      (m) => m[1],
    );
    for (const token of used) expect(paletteTokens).toContain(token);
  });

  it('uses the EuroVis 2028 Paris mark and resolves absent annual marks to a deliberate placeholder', () => {
    expect(theme.logo).toEqual({
      src: '/brand/eurovis28logo_mini.svg',
      alt: 'EuroVis 2028 Paris',
      placeholder: false,
    });
    expect(resolveLogoView(theme.logo)).toEqual({
      kind: 'image',
      src: '/brand/eurovis28logo_mini.svg',
      alt: 'EuroVis 2028 Paris',
    });
    expect(resolveLogoView({ alt: 'EuroVis', placeholder: true })).toEqual({
      kind: 'placeholder',
      label: 'Conference logo',
    });
    expect(resolveLogoView({ alt: 'EuroVis', placeholder: false })).toEqual({
      kind: 'placeholder',
      label: 'Conference logo',
    });
    expect(resolveLogoView(undefined)).toEqual({
      kind: 'placeholder',
      label: 'Conference logo',
    });
  });
});

describe('hero logo', () => {
  it('uses the extended EuroVis 2028 Paris logo with exact alt text', () => {
    expect(theme.heroLogo).toEqual({
      src: '/brand/eurovis28logo_extended.svg',
      alt: 'EuroVis 2028 Paris',
    });
  });
});
