import { lstat, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';

const PREFIX = 'eurovis-template/';
const FIXED_DOS_DATE = 0x21;

function normalized(path) {
  return path.split(sep).join('/').replace(/^\.\//, '');
}
function outsideRoot(path) {
  return path === '..' || path.startsWith(`..${sep}`) || isAbsolute(path);
}
function excluded(path, patterns) {
  return patterns.some(
    (pattern) =>
      path === pattern || path.startsWith(`${pattern.replace(/\/$/, '')}/`),
  );
}
const forbiddenSegments = new Set([
  '.git',
  '.astro',
  '.superpowers',
  'node_modules',
  'dist',
  'playwright-report',
  'test-results',
]);

function assertAllowed(path) {
  const segments = path.split('/');
  if (
    segments.some((segment) => forbiddenSegments.has(segment)) ||
    segments.some(
      (segment) => segment === '.env' || segment.startsWith('.env.'),
    ) ||
    path.endsWith('.zip')
  ) {
    throw new Error(`Archive manifest contains a forbidden path: ${path}`);
  }
}

async function assertNoSymlinkComponents(root, relativePath) {
  let cursor = root;
  for (const segment of relativePath.split(sep)) {
    cursor = resolve(cursor, segment);
    if ((await lstat(cursor)).isSymbolicLink())
      throw new Error(
        `Archive input contains a symbolic link: ${normalized(relativePath)}`,
      );
  }
}

export async function collectArchiveEntries(root, manifest) {
  const rootPath = resolve(root);
  const results = new Map();

  async function visit(absolute, relativePath) {
    const archiveRelative = normalized(relativePath);
    if (excluded(archiveRelative, manifest.exclude ?? [])) return;
    assertAllowed(archiveRelative);
    await assertNoSymlinkComponents(rootPath, relativePath);
    const info = await lstat(absolute);
    if (info.isDirectory())
      throw new Error(
        `Archive manifest must list explicit files, not directories: ${archiveRelative}`,
      );
    if (info.isFile())
      results.set(archiveRelative, {
        archivePath: `${PREFIX}${archiveRelative}`,
        data: await readFile(absolute),
      });
  }

  for (const item of manifest.include) {
    const absolute = resolve(rootPath, item);
    const relativePath = relative(rootPath, absolute);
    if (outsideRoot(relativePath))
      throw new Error(`Archive path is outside repository: ${item}`);
    await visit(absolute, relativePath);
  }
  return [...results.values()].sort((a, b) =>
    a.archivePath < b.archivePath ? -1 : a.archivePath > b.archivePath ? 1 : 0,
  );
}

const crcTable = Array.from({ length: 256 }, (_, index) => {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1)
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value >>> 0;
});

function crc32(data) {
  let crc = 0xffffffff;
  for (const byte of data) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function localHeader(name, data, crc) {
  const header = Buffer.alloc(30);
  header.writeUInt32LE(0x04034b50, 0);
  header.writeUInt16LE(20, 4);
  header.writeUInt16LE(0x0800, 6);
  header.writeUInt16LE(0, 8);
  header.writeUInt16LE(0, 10);
  header.writeUInt16LE(FIXED_DOS_DATE, 12);
  header.writeUInt32LE(crc, 14);
  header.writeUInt32LE(data.length, 18);
  header.writeUInt32LE(data.length, 22);
  header.writeUInt16LE(name.length, 26);
  header.writeUInt16LE(0, 28);
  return header;
}

function centralHeader(name, data, crc, offset) {
  const header = Buffer.alloc(46);
  header.writeUInt32LE(0x02014b50, 0);
  header.writeUInt16LE(20, 4);
  header.writeUInt16LE(20, 6);
  header.writeUInt16LE(0x0800, 8);
  header.writeUInt16LE(0, 10);
  header.writeUInt16LE(0, 12);
  header.writeUInt16LE(FIXED_DOS_DATE, 14);
  header.writeUInt32LE(crc, 16);
  header.writeUInt32LE(data.length, 20);
  header.writeUInt32LE(data.length, 24);
  header.writeUInt16LE(name.length, 28);
  header.writeUInt16LE(0, 30);
  header.writeUInt16LE(0, 32);
  header.writeUInt16LE(0, 34);
  header.writeUInt16LE(0, 36);
  header.writeUInt32LE(0, 38);
  header.writeUInt32LE(offset, 42);
  return header;
}

export async function createDeterministicZip(entries, outputPath) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;
  for (const entry of [...entries].sort((a, b) =>
    a.archivePath < b.archivePath ? -1 : a.archivePath > b.archivePath ? 1 : 0,
  )) {
    const name = Buffer.from(entry.archivePath, 'utf8');
    const data = Buffer.from(entry.data);
    const crc = crc32(data);
    const local = localHeader(name, data, crc);
    localParts.push(local, name, data);
    centralParts.push(centralHeader(name, data, crc, offset), name);
    offset += local.length + name.length + data.length;
  }
  const centralSize = centralParts.reduce(
    (total, part) => total + part.length,
    0,
  );
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralSize, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(
    outputPath,
    Buffer.concat([...localParts, ...centralParts, end]),
  );
}

export function listZipEntries(input) {
  const buffer = Buffer.from(input);
  const names = [];
  let offset = 0;
  while (
    offset + 4 <= buffer.length &&
    buffer.readUInt32LE(offset) === 0x04034b50
  ) {
    const size = buffer.readUInt32LE(offset + 18);
    const nameLength = buffer.readUInt16LE(offset + 26);
    const extraLength = buffer.readUInt16LE(offset + 28);
    const nameStart = offset + 30;
    names.push(
      buffer.subarray(nameStart, nameStart + nameLength).toString('utf8'),
    );
    offset = nameStart + nameLength + extraLength + size;
  }
  return names;
}
