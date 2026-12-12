import { readdir, readFile } from 'node:fs/promises';
import { basename, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';

const expectedTrackIds = [
  'dirk-bartz-prize',
  'full-papers',
  'panels-tutorials',
  'posters',
  'short-papers',
  'stars',
  'workshops',
];

async function frontmatter(directory: string) {
  const files = (await readdir(resolve(directory)))
    .filter((file) => file.endsWith('.md'))
    .sort();
  return Promise.all(
    files.map(async (file) => {
      const source = await readFile(resolve(directory, file), 'utf8');
      return { id: basename(file, '.md'), data: parse(source.split('---')[1]) };
    }),
  );
}

describe('track reference content', () => {
  it('provides the complete latest-known track set with matching calls', async () => {
    const tracks = await frontmatter('src/content/tracks');
    const calls = await frontmatter('src/content/calls');
    expect(tracks.map(({ id }) => id)).toEqual(expectedTrackIds);
    expect(calls.map(({ data }) => data.track).sort()).toEqual(
      expectedTrackIds,
    );

    const callById = new Map(calls.map((call) => [call.id, call]));
    for (const track of tracks) {
      const call = callById.get(track.data.call);
      expect(call, `${track.id} must link to an existing call`).toBeDefined();
      expect(call?.data.track).toBe(track.id);
    }
  });

  it('labels every inherited track with its year without linking to the old site', async () => {
    const tracks = await frontmatter('src/content/tracks');
    for (const { data } of tracks) {
      expect(data.editionStatus).toBe('reference');
      expect(data.editionYear).toBe(2027);
      expect(data).not.toHaveProperty('provenanceUrl');
      expect(JSON.stringify(data)).not.toContain('eurovis27');
    }
  });

  it('keeps inherited deadlines labelled with their reference year but without source links', async () => {
    const calls = await frontmatter('src/content/calls');
    for (const { data } of calls) {
      expect(JSON.stringify(data)).not.toContain('eurovis27');
      for (const deadline of data.deadlines) {
        expect(deadline).not.toHaveProperty('provenanceUrl');
        if (deadline.status === 'reference')
          expect(deadline.referenceYear).toBe(2027);
      }
    }
  });
  it('separates official tracks from awards and nominations', async () => {
    const tracks = await frontmatter('src/content/tracks');
    const awards = tracks
      .filter(({ data }) => data.category === 'award')
      .map(({ id }) => id);
    expect(awards).toEqual(['dirk-bartz-prize']);
    for (const { data } of tracks)
      expect(['track', 'award', undefined]).toContain(data.category);
  });
});
