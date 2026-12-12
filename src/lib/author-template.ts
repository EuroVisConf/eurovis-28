import { existsSync } from 'node:fs';
import { join } from 'node:path';

export interface AuthorTemplateLink {
  available: boolean;
  href: string;
  label: string;
}

export const authorTemplateSection = '/guidelines/authors/#latex-template';

function existsInPublic(path: string): boolean {
  // Builds run from the project root (npm scripts), where public/ lives.
  return existsSync(join(process.cwd(), 'public', path));
}

/**
 * Link straight to the LaTeX template zip once a chair drops it into
 * public/; until then point to the author guidelines section that says
 * when it will be available. Paths are site-relative; wrap with assetPath or
 * pathFor when rendering.
 */
export function resolveAuthorTemplate(
  path: string,
  exists: (path: string) => boolean = existsInPublic,
): AuthorTemplateLink {
  return exists(path)
    ? {
        available: true,
        href: path,
        label: 'Download the LaTeX author template (.zip)',
      }
    : {
        available: false,
        href: authorTemplateSection,
        label: 'LaTeX author template (coming soon)',
      };
}
