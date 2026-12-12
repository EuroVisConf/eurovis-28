import { describe, expect, it } from 'vitest';
import { conference, socialLinks } from '../../src/data/conference';
import { conferenceDateLabel } from '../../src/lib/dates';

describe('conference identity', () => {
  it('announces the EuroVis 2028 dates', () => {
    expect(conference.startDate).toBe('2028-05-29');
    expect(conference.endDate).toBe('2028-06-02');
    expect(conferenceDateLabel(conference)).toBe('29 May–2 June 2028');
  });

  it('names the Sorbonne Université conference centre as the venue', () => {
    expect(conference.venue).toBe(
      'International Conference Center of Sorbonne Université (CICSU), Paris',
    );
  });

  it('links the repository and its issue form for website bug reports', () => {
    expect(conference.repositoryUrl).toBe(
      'https://github.com/EuroVisConf/eurovis-28',
    );
    expect(conference.issueUrl).toBe(
      'https://github.com/EuroVisConf/eurovis-28/issues/new',
    );
  });

  it('lists only social profiles that have a URL, each with an exact label', () => {
    const links = socialLinks(conference);
    for (const link of links) {
      expect(link.label).toMatch(/^EuroVis on (LinkedIn|Bluesky|GitHub)$/);
      expect(new URL(link.url).protocol).toBe('https:');
    }
    expect(links.map((link) => link.network)).toContain('github');
    expect(
      socialLinks({ ...conference, socials: { github: '' } }).map(
        (l) => l.network,
      ),
    ).toEqual([]);
  });
});
