import { describe, expect, it } from 'vitest';
import { conference } from '../../src/data/conference';
import { theme } from '../../src/data/theme';
import { buildEventJsonLd, buildSocialMeta } from '../../src/lib/social';

const site = 'https://eurovis.example';

function meta(tags: ReturnType<typeof buildSocialMeta>, key: string) {
  return tags.find((tag) => tag.property === key || tag.name === key)?.content;
}

describe('social sharing metadata', () => {
  const tags = buildSocialMeta({
    title: 'Venue & travel · EuroVis 2028',
    description: 'Where EuroVis 2028 takes place.',
    url: new URL('/venue/', site),
    site,
  });

  it('describes the page for Open Graph with absolute URLs', () => {
    expect(meta(tags, 'og:type')).toBe('website');
    expect(meta(tags, 'og:site_name')).toBe(conference.name);
    expect(meta(tags, 'og:title')).toBe('Venue & travel · EuroVis 2028');
    expect(meta(tags, 'og:description')).toBe(
      'Where EuroVis 2028 takes place.',
    );
    expect(meta(tags, 'og:url')).toBe('https://eurovis.example/venue/');
    expect(meta(tags, 'og:locale')).toBe('en_GB');
  });

  it('shares the branded 1200×630 card with alt text', () => {
    expect(meta(tags, 'og:image')).toBe(
      `https://eurovis.example${theme.socialImage.src}`,
    );
    expect(meta(tags, 'og:image:width')).toBe('1200');
    expect(meta(tags, 'og:image:height')).toBe('630');
    expect(meta(tags, 'og:image:alt')).toBe(theme.socialImage.alt);
  });

  it('asks for large image cards on X/Twitter and similar apps', () => {
    expect(meta(tags, 'twitter:card')).toBe('summary_large_image');
    expect(meta(tags, 'twitter:title')).toBe('Venue & travel · EuroVis 2028');
    expect(meta(tags, 'twitter:image')).toBe(meta(tags, 'og:image'));
    expect(meta(tags, 'twitter:image:alt')).toBe(theme.socialImage.alt);
  });

  it('keeps the image under a repository subpath', () => {
    const sub = buildSocialMeta({
      title: 'T',
      description: 'D',
      url: new URL('/eurovis-test/', 'https://example.github.io'),
      site: 'https://example.github.io',
      base: '/eurovis-test/',
    });
    expect(meta(sub, 'og:image')).toBe(
      `https://example.github.io/eurovis-test${theme.socialImage.src}`,
    );
  });

  it('marks news as articles with a publication time', () => {
    const article = buildSocialMeta({
      title: 'News',
      description: 'D',
      url: new URL('/news/welcome/', site),
      site,
      article: { publishedTime: new Date('2026-11-20T00:00:00Z') },
    });
    expect(meta(article, 'og:type')).toBe('article');
    expect(meta(article, 'article:published_time')).toBe(
      '2026-11-20T00:00:00.000Z',
    );
  });
});

describe('event structured data', () => {
  it('describes the conference as a schema.org Event at its venue', () => {
    const data = buildEventJsonLd(conference, `${site}/`);
    expect(data).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: conference.name,
      startDate: '2028-05-29',
      endDate: '2028-06-02',
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      url: `${site}/`,
      location: {
        '@type': 'Place',
        name: conference.venue,
        address: {
          '@type': 'PostalAddress',
          streetAddress: '4 place Jussieu',
          postalCode: '75005',
          addressLocality: 'Paris',
          addressCountry: 'FR',
        },
      },
      organizer: { '@type': 'Organization', name: 'Eurographics Association' },
    });
  });

  it('is omitted while the dates are not announced', () => {
    expect(
      buildEventJsonLd({ ...conference, startDate: undefined }, `${site}/`),
    ).toBeNull();
  });
});
