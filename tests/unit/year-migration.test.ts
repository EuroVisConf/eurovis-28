import { readFile, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';

async function markdownFiles(directory: string): Promise<string[]> {
  return (await readdir(directory))
    .filter((name) => name.endsWith('.md'))
    .map((name) => resolve(directory, name));
}

async function sourceFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((entry) =>
        entry.isDirectory()
          ? sourceFiles(resolve(directory, entry.name))
          : [resolve(directory, entry.name)],
      ),
    )
  ).flat();
}

async function frontmatter(path: string) {
  const source = await readFile(path, 'utf8');
  const yaml = source.match(/^---\n([\s\S]*?)\n---/)?.[1];
  if (!yaml) throw new Error(`Missing frontmatter: ${path}`);
  return { data: parse(yaml), source };
}

describe('EuroVis 2028 migration', () => {
  it('keeps all inherited call dates as explicit 2027 planning references', async () => {
    const files = await markdownFiles(resolve('src/content/calls'));
    for (const file of files) {
      const { data } = await frontmatter(file);
      expect(data.summary, file).not.toMatch(/EuroVis 2027/);
      for (const deadline of data.deadlines) {
        if (new Date(deadline.at).getUTCFullYear() <= 2027) {
          expect(deadline.status, `${file}:${deadline.id}`).toBe('reference');
          expect(deadline.referenceYear, `${file}:${deadline.id}`).toBe(2027);
        }
      }
    }
  });

  it('does not publish inherited 2027 sessions or stale host-city copy', async () => {
    for (const file of await markdownFiles(
      resolve('src/content/program/sessions'),
    )) {
      expect((await frontmatter(file)).data.state, file).not.toBe('published');
    }
    const contentFiles = [
      ...(await markdownFiles(resolve('src/content/news'))),
      ...(await markdownFiles(resolve('src/content/pages'))),
    ];
    for (const file of contentFiles) {
      const { source } = await frontmatter(file);
      expect(source, file).not.toMatch(/EuroVis 2027|Stuttgart/);
    }
    const provisional = [
      ...(await markdownFiles(resolve('src/content/tracks'))),
      ...(await sourceFiles(resolve('src/content/events'))).filter((path) =>
        path.endsWith('.md'),
      ),
    ];
    for (const file of provisional) {
      const { data } = await frontmatter(file);
      if (data.state === 'scheduled')
        expect(data.expected, file).not.toMatch(/2027/);
    }
    for (const file of (await sourceFiles(resolve('src/pages'))).filter(
      (path) =>
        path.endsWith('.astro') && !path.endsWith('/about/archive.astro'),
    )) {
      expect(await readFile(file, 'utf8'), file).not.toMatch(
        /EuroVis 2027|Stuttgart|Come to Stuttgart/,
      );
    }
  });
});
