import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  collectArchiveEntries,
  createDeterministicZip,
} from './template-archive.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const manifest = JSON.parse(
  await readFile(resolve(root, 'template-files.json'), 'utf8'),
);
const output = resolve(root, 'public/assets/downloads/eurovis-template.zip');
const entries = await collectArchiveEntries(root, manifest);
await createDeterministicZip(entries, output);
console.log(`Created ${output} with ${entries.length} files.`);
