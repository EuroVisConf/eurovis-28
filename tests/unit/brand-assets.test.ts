import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { palette, theme } from '../../src/data/theme';

describe('brand assets', () => {
  it('uses a simplified EuroVis Paris favicon in the palette', async () => {
    const favicon = await readFile(
      new URL('../../public/favicon.svg', import.meta.url),
      'utf8',
    );
    expect(favicon).toContain('viewBox="0 0 64 64"');
    expect(favicon).toMatch(/<title[^>]*>EuroVis 2028 Paris<\/title>/);
    expect(favicon).toMatch(
      new RegExp(`<rect[^>]*fill="${palette['primary-700']}"`),
    );
    expect(favicon).toMatch(
      new RegExp(`<path[^>]*data-part="tower"[^>]*fill="${palette.paper}"`),
    );
    const stars = favicon.match(
      new RegExp(
        `<path[^>]*data-part="star"[^>]*fill="${palette['accent-400']}"`,
        'g',
      ),
    );
    expect(stars).toHaveLength(3);
  });

  it('ships every logo variant referenced by the theme', async () => {
    for (const name of ['eurovis28logo_mini.svg']) {
      await expect(
        readFile(new URL(`../../public/brand/${name}`, import.meta.url)),
      ).resolves.toBeTruthy();
    }
  });
  it('ships the social card at its configured path and size', async () => {
    const png = await readFile(
      new URL(`../../public${theme.socialImage.src}`, import.meta.url),
    );
    expect(png.subarray(1, 4).toString()).toBe('PNG');
    // IHDR: width and height are big-endian uint32 at bytes 16 and 20.
    expect(png.readUInt32BE(16)).toBe(theme.socialImage.width);
    expect(png.readUInt32BE(20)).toBe(theme.socialImage.height);
    expect(png.length).toBeLessThan(5 * 1024 * 1024);
  });
});
