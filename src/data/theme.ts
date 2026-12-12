/**
 * EuroVis 2028 palette, tiered by role (not hue) so a yearly rebrand only
 * changes values here. Designer names: primary = blues, accent = purples,
 * callout = sands. `primary-50` is derived (35% primary-100 on white) for
 * subtle panels. Every color on the site must come from these tokens via the
 * utility classes in `src/styles/utilities.css` or `var(--<token>)`.
 *
 * - primary: structure (text, headings, bands, links, lines)
 * - accent: the default accent (active nav, hover, focus, pills, markers)
 * - callout: only template download, reviewer guidelines and deadlines
 */
export const palette = {
  'primary-900': '#111b20',
  'primary-700': '#223540',
  'primary-500': '#436b80',
  'primary-300': '#7fafca',
  'primary-100': '#b1cfdf',
  'primary-50': '#e4eef4',
  'accent-700': '#806e89',
  'accent-400': '#b396be',
  'accent-100': '#d8d0dd',
  'callout-700': '#77674b',
  'callout-400': '#e8cb91',
  'callout-100': '#eae4d7',
  paper: '#ffffff',
} as const;

export type PaletteToken = keyof typeof palette;
export const paletteTokens = Object.keys(palette) as PaletteToken[];

export interface ThemeConfig {
  palette: Record<PaletteToken, string>;
  logo: LogoConfig;
  /** Wide logo shown as the home page heading (needs a light background). */
  heroLogo: { src: string; alt: string };
  /** 1200×630 PNG shown when a page is shared (Open Graph, X, LinkedIn…). */
  socialImage: { src: string; alt: string; width: number; height: number };
}

export interface LogoConfig {
  src?: string;
  alt: string;
  placeholder: boolean;
}
export type LogoView =
  | { kind: 'image'; src: string; alt: string }
  | { kind: 'placeholder'; label: string };

export const theme: ThemeConfig = {
  palette,
  logo: {
    src: '/brand/eurovis28logo_mini.svg',
    alt: 'EuroVis 2028 Paris',
    placeholder: false,
  },
  heroLogo: {
    src: '/brand/eurovis28logo_extended.svg',
    alt: 'EuroVis 2028 Paris',
  },
  socialImage: {
    src: '/brand/social-card.png',
    alt: 'EuroVis 2028 Paris, 29 May–2 June 2028, Sorbonne Université',
    width: 1200,
    height: 630,
  },
};

export function resolveLogoView(logo?: LogoConfig): LogoView {
  return logo?.src && !logo.placeholder
    ? { kind: 'image', src: logo.src, alt: logo.alt }
    : { kind: 'placeholder', label: 'Conference logo' };
}

export function themeCss(value = theme): string {
  return (Object.entries(value.palette) as [PaletteToken, string][])
    .map(([token, hex]) => `--${token}:${hex}`)
    .join(';');
}
