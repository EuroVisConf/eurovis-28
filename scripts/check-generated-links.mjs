import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';

const [root = 'dist', base = '/'] = process.argv.slice(2);
const files = [];
async function walk(directory) {
  for (const name of await readdir(directory)) {
    const path = resolve(directory, name);
    if ((await stat(path)).isDirectory()) await walk(path);
    else if (name.endsWith('.html')) files.push(path);
  }
}
await walk(root);
const broken = [];
const normalizedBase =
  base === '/' ? '/' : `/${base.replace(/^\/+|\/+$/g, '')}/`;
const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

async function firstExisting(candidates) {
  for (const candidate of candidates) {
    try {
      await stat(candidate);
      return candidate;
    } catch {}
  }
  return undefined;
}

for (const file of files) {
  const html = await readFile(file, 'utf8');
  const canonical = html.match(
    /<link[^>]+rel="canonical"[^>]+href="([^"]+)"/i,
  )?.[1];
  if (!canonical) broken.push(`${file}: missing canonical URL`);
  else {
    try {
      const pathname = new URL(canonical).pathname;
      if (
        !pathname.startsWith(normalizedBase) ||
        (normalizedBase !== '/' &&
          pathname.includes(`${normalizedBase}${normalizedBase.slice(1)}`))
      ) {
        broken.push(`${file}: canonical outside base (${canonical})`);
      }
    } catch {
      broken.push(`${file}: invalid canonical URL (${canonical})`);
    }
  }

  for (const [, href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(?:[a-z]+:|data:)/i.test(href)) continue;
    const [pathAndQuery, rawFragment] = href.split('#', 2);
    const withoutFragment = pathAndQuery.split('?')[0];
    const relative = withoutFragment.startsWith('/')
      ? withoutFragment.replace(
          new RegExp(`^${escapeRegex(normalizedBase)}`),
          '',
        )
      : withoutFragment;
    const target = href.startsWith('#')
      ? file
      : withoutFragment.startsWith('/')
        ? resolve(root, relative)
        : resolve(dirname(file), relative);
    const candidates = [
      target,
      `${target}.html`,
      resolve(target, 'index.html'),
    ];
    const existing = await firstExisting(candidates);
    if (!existing) {
      broken.push(`${file}: ${href}`);
      continue;
    }
    if (rawFragment && existing.endsWith('.html')) {
      const fragment = decodeURIComponent(rawFragment);
      const targetHtml = await readFile(existing, 'utf8');
      if (
        !new RegExp(`\\sid=["']${escapeRegex(fragment)}["']`).test(targetHtml)
      )
        broken.push(`${file}: missing fragment target ${href}`);
    }
  }
}
if (broken.length) {
  console.error(`Broken generated links:\n${broken.join('\n')}`);
  process.exit(1);
}
console.log(`Checked ${files.length} HTML files: no broken generated links.`);
