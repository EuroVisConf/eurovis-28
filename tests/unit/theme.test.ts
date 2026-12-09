import { describe, expect, it } from 'vitest';
import { resolveLogoView, theme, themeCss } from '../../src/data/theme';

describe('theme tokens', () => {
  it('emits semantic variables used by components', () => {
    const css = themeCss();
    expect(css).toContain('--color-brand:#123F66');
    expect(css).toContain('--color-focus:#58B8C7');
    expect(css).toContain('--color-signal:#E56B2F');
    expect(css).toContain('--color-ink:#202A32');
    expect(css).toContain('--color-paper:#FFFFFF');
    expect(css).toContain('--color-surface-muted:#EEF3F5');
  });

  it('uses the EuroVis wordmark and resolves absent annual marks to a deliberate placeholder', () => {
    expect(theme.logo).toEqual({
      src: '/brand/logo.svg',
      alt: 'EuroVis',
      placeholder: false,
    });
    expect(resolveLogoView(theme.logo)).toEqual({
      kind: 'image',
      src: '/brand/logo.svg',
      alt: 'EuroVis',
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
