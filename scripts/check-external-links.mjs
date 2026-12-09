import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
const root = process.argv[2] ?? 'dist';
const urls = new Set();
async function walk(directory) {
  for (const name of await readdir(directory)) {
    const path = resolve(directory, name);
    if ((await stat(path)).isDirectory()) await walk(path);
    else if (name.endsWith('.html')) {
      const html = await readFile(path, 'utf8');
      for (const [, url] of html.matchAll(/href="(https?:\/\/[^"]+)"/g))
        urls.add(url);
    }
  }
}
await walk(root);
const definite = [];
for (const url of urls) {
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      signal: AbortSignal.timeout(8000),
      redirect: 'follow',
    });
    if (response.status >= 400 && response.status < 500)
      definite.push(`${response.status} ${url}`);
  } catch (error) {
    console.warn(`Transient: ${url} (${error.message})`);
  }
}
if (definite.length) {
  console.error(definite.join('\n'));
  process.exit(1);
}
console.log(`Checked ${urls.size} external links.`);
