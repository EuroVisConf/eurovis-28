import type { ConferenceConfig } from '../data/conference';
import { conference as defaultConference } from '../data/conference';
import { theme } from '../data/theme';
import { normalizeBase } from './paths';

export interface MetaTag {
  property?: string;
  name?: string;
  content: string;
}

export interface SocialMetaInput {
  title: string;
  description: string;
  /** Absolute URL of the page being shared. */
  url: URL;
  /** Site origin (Astro.site); image URLs are made absolute against it. */
  site: string | URL;
  /** Deployment base path, e.g. `/eurovis-test/`. Defaults to `/`. */
  base?: string;
  image?: typeof theme.socialImage;
  article?: { publishedTime: Date };
  conference?: Pick<ConferenceConfig, 'name'>;
}

/**
 * Open Graph and Twitter/X card tags for a page. Every URL is absolute, as
 * link-preview crawlers require.
 */
export function buildSocialMeta({
  title,
  description,
  url,
  site,
  base = '/',
  image = theme.socialImage,
  article,
  conference = defaultConference,
}: SocialMetaInput): MetaTag[] {
  const imageUrl = new URL(
    `${normalizeBase(base)}${image.src.replace(/^\/+/, '')}`,
    site,
  ).href;
  const og = (property: string, content: string): MetaTag => ({
    property,
    content,
  });
  const tw = (name: string, content: string): MetaTag => ({ name, content });
  return [
    og('og:type', article ? 'article' : 'website'),
    og('og:site_name', conference.name),
    og('og:locale', 'en_GB'),
    og('og:title', title),
    og('og:description', description),
    og('og:url', url.href),
    og('og:image', imageUrl),
    og('og:image:width', String(image.width)),
    og('og:image:height', String(image.height)),
    og('og:image:alt', image.alt),
    ...(article
      ? [og('article:published_time', article.publishedTime.toISOString())]
      : []),
    tw('twitter:card', 'summary_large_image'),
    tw('twitter:title', title),
    tw('twitter:description', description),
    tw('twitter:image', imageUrl),
    tw('twitter:image:alt', image.alt),
  ];
}

/**
 * schema.org Event for the conference (rich results in search and some
 * apps). Omitted until both dates are announced.
 */
export function buildEventJsonLd(
  value: Pick<
    ConferenceConfig,
    | 'name'
    | 'description'
    | 'startDate'
    | 'endDate'
    | 'venue'
    | 'venueAddress'
    | 'organizer'
  >,
  url: string,
): Record<string, unknown> | null {
  if (!value.startDate || !value.endDate) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: value.name,
    description: value.description,
    startDate: value.startDate,
    endDate: value.endDate,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    url,
    location: {
      '@type': 'Place',
      name: value.venue,
      address: { '@type': 'PostalAddress', ...value.venueAddress },
    },
    organizer: {
      '@type': 'Organization',
      name: value.organizer.name,
      url: value.organizer.url,
    },
  };
}
