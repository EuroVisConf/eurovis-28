export interface ThemeConfig {
  brand: string;
  focus: string;
  signal: string;
  ink: string;
  muted: string;
  paper: string;
  logo: LogoConfig;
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
  brand: '#123F66',
  focus: '#58B8C7',
  signal: '#E56B2F',
  ink: '#202A32',
  muted: '#EEF3F5',
  paper: '#FFFFFF',
  logo: { src: '/brand/logo.svg', alt: 'EuroVis', placeholder: false },
};

export function resolveLogoView(logo?: LogoConfig): LogoView {
  return logo?.src && !logo.placeholder
    ? { kind: 'image', src: logo.src, alt: logo.alt }
    : { kind: 'placeholder', label: 'Conference logo' };
}

export function themeCss(value = theme): string {
  return [
    `--color-brand:${value.brand}`,
    `--color-focus:${value.focus}`,
    `--color-signal:${value.signal}`,
    `--color-ink:${value.ink}`,
    `--color-surface-muted:${value.muted}`,
    `--color-paper:${value.paper}`,
  ].join(';');
}
