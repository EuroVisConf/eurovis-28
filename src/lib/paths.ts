const PASSTHROUGH = /^(?:[a-z][a-z\d+.-]*:|#)/i;

export function normalizeBase(base = '/'): string {
  const clean = base.replace(/\/{2,}/g, '/');
  if (clean === '/' || clean === '') return '/';
  return `/${clean.replace(/^\/+|\/+$/g, '')}/`;
}

export function pathFor(
  path: string,
  base = import.meta.env.BASE_URL ?? '/',
): string {
  if (PASSTHROUGH.test(path)) return path;
  const normalized = normalizeBase(base);
  const cleanPath = path.replace(/^\/+/, '');
  if (!cleanPath) return normalized;
  if (normalized !== '/' && `/${cleanPath}`.startsWith(normalized))
    return `/${cleanPath}`;
  return `${normalized}${cleanPath}`.replace(/\/{2,}/g, '/');
}

export const assetPath = pathFor;
