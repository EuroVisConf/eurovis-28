import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';

describe('brand assets', () => {
  it('uses a clear EV favicon without a stray leading I', async () => {
    const favicon = await readFile(
      new URL('../../public/favicon.svg', import.meta.url),
      'utf8',
    );
    expect(favicon).toContain('viewBox="0 0 64 64"');
    expect(favicon).toMatch(/<title[^>]*>[^<]*EuroVis EV[^<]*<\/title>/);
    expect(favicon).toContain('fill="#123f66"');
    expect(favicon).toMatch(/<path[^>]*data-letter="E"[^>]*fill="#fff"/);
    expect(favicon).toMatch(/<path[^>]*data-letter="V"[^>]*fill="#e56b2f"/);
    expect(favicon.match(/data-letter=/g)).toHaveLength(2);
  });
});
