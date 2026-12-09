import {
  mkdtemp,
  mkdir,
  readFile,
  rm,
  symlink,
  writeFile,
} from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  collectArchiveEntries,
  createDeterministicZip,
  listZipEntries,
} from '../../scripts/template-archive.mjs';

const temporary: string[] = [];
async function fixture() {
  const root = await mkdtemp(join(tmpdir(), 'eurovis-archive-'));
  temporary.push(root);
  await mkdir(join(root, 'src'), { recursive: true });
  await mkdir(join(root, 'public/assets/downloads'), { recursive: true });
  await writeFile(join(root, 'README.md'), 'read me\n');
  await writeFile(join(root, 'package.json'), '{}\n');
  await writeFile(join(root, 'AGENTS.md'), 'agents\n');
  await writeFile(join(root, 'src/content.config.ts'), 'export {};\n');
  await writeFile(
    join(root, 'public/assets/downloads/eurovis-template.zip'),
    'old',
  );
  return root;
}

afterEach(async () =>
  Promise.all(
    temporary
      .splice(0)
      .map((path) => rm(path, { recursive: true, force: true })),
  ),
);

describe('downloadable template archive', () => {
  it('creates byte-identical safe archives with one top-level directory', async () => {
    const root = await fixture();
    const manifest = {
      include: [
        'src/content.config.ts',
        'AGENTS.md',
        'README.md',
        'package.json',
      ],
      exclude: [],
    };
    const firstEntries = await collectArchiveEntries(root, manifest);
    const secondEntries = await collectArchiveEntries(root, {
      ...manifest,
      include: [...manifest.include].reverse(),
    });
    const first = join(root, 'first.zip');
    const second = join(root, 'second.zip');
    await createDeterministicZip(firstEntries, first);
    await createDeterministicZip(secondEntries, second);

    expect(await readFile(first)).toEqual(await readFile(second));
    const names = listZipEntries(await readFile(first));
    expect(names).toEqual([
      'eurovis-template/AGENTS.md',
      'eurovis-template/README.md',
      'eurovis-template/package.json',
      'eurovis-template/src/content.config.ts',
    ]);
    expect(names.some((name) => name.includes('eurovis-template.zip'))).toBe(
      false,
    );
  });

  it('rejects manifest traversal and symbolic links', async () => {
    const root = await fixture();
    await symlink(join(root, 'README.md'), join(root, 'src/readme-link'));
    await expect(
      collectArchiveEntries(root, { include: ['../outside'], exclude: [] }),
    ).rejects.toThrow(/outside repository/);
    await expect(
      collectArchiveEntries(root, {
        include: ['src/readme-link'],
        exclude: [],
      }),
    ).rejects.toThrow(/symbolic link/);
  });

  it('requires an explicit safe file list and enforces forbidden paths independently', async () => {
    const root = await fixture();
    await writeFile(join(root, '.env'), 'SECRET=value\n');
    await expect(
      collectArchiveEntries(root, { include: ['src'], exclude: [] }),
    ).rejects.toThrow(/explicit files/);
    await expect(
      collectArchiveEntries(root, { include: ['.env'], exclude: [] }),
    ).rejects.toThrow(/forbidden/);

    const outside = await mkdtemp(join(tmpdir(), 'eurovis-outside-'));
    temporary.push(outside);
    await writeFile(join(outside, 'secret.txt'), 'secret\n');
    await symlink(outside, join(root, 'linked'), 'dir');
    await expect(
      collectArchiveEntries(root, {
        include: ['linked/secret.txt'],
        exclude: [],
      }),
    ).rejects.toThrow(/symbolic link/);
  });
});
