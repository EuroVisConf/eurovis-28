export interface ConferenceConfig {
  name: string;
  shortName: string;
  year: number;
  startDate?: string;
  endDate?: string;
  dateFallback: string;
  city: string;
  country: string;
  venue: string;
  /** One sentence about the venue's setting, shown on the home page. */
  venueNote: string;
  /** Postal address of the venue, used in search-engine event data. */
  venueAddress: {
    streetAddress: string;
    postalCode: string;
    addressLocality: string;
    /** ISO 3166-1 alpha-2 country code, e.g. FR. */
    addressCountry: string;
  };
  /** Organization hosting the series (search-engine event data). */
  organizer: { name: string; url: string };
  timezone: string;
  description: string;
  contact: string;
  repositoryUrl: string;
  /** Where visitors report website problems (e.g. the repository's new-issue form). */
  issueUrl: string;
  /** Official social profiles; leave a value empty to hide that network. */
  socials: Partial<Record<SocialNetwork, string>>;
  /** Organizations and archives worth linking from the footer and About page. */
  relatedLinks: { label: string; url: string }[];
  /**
   * LaTeX author template, served from public/. Until the file exists the
   * site links to the author guidelines section instead.
   */
  authorTemplate: string;
  registrationExpected: string;
  programExpected: string;
}

export type SocialNetwork = 'linkedin' | 'bluesky' | 'github';

export interface SocialLink {
  network: SocialNetwork;
  label: string;
  name: string;
  url: string;
}

const socialNames: Record<SocialNetwork, string> = {
  linkedin: 'LinkedIn',
  bluesky: 'Bluesky',
  github: 'GitHub',
};

export function socialLinks(
  value: Pick<ConferenceConfig, 'socials' | 'shortName'>,
): SocialLink[] {
  return (Object.keys(socialNames) as SocialNetwork[])
    .filter((network) => value.socials[network])
    .map((network) => ({
      network,
      name: socialNames[network],
      label: `${value.shortName} on ${socialNames[network]}`,
      url: value.socials[network] as string,
    }));
}

export const conference: ConferenceConfig = {
  name: 'EuroVis 2028',
  shortName: 'EuroVis',
  year: 2028,
  startDate: '2028-05-29',
  endDate: '2028-06-02',
  dateFallback: 'Dates to be announced',
  city: 'Paris',
  country: 'France',
  venue:
    'International Conference Center of Sorbonne Université (CICSU), Paris',
  venueNote:
    'On the Pierre et Marie Curie campus in the heart of the Latin Quarter.',
  venueAddress: {
    streetAddress: '4 place Jussieu',
    postalCode: '75005',
    addressLocality: 'Paris',
    addressCountry: 'FR',
  },
  organizer: {
    name: 'Eurographics Association',
    url: 'https://www.eurographics.org',
  },
  timezone: 'Europe/Paris',
  description: 'The Eurographics Conference on Visualization',
  contact: 'conference@example.org',
  repositoryUrl: 'https://github.com/EuroVisConf/eurovis-28',
  issueUrl: 'https://github.com/EuroVisConf/eurovis-28/issues/new',
  socials: {
    linkedin: 'https://www.linkedin.com/company/eurovis-2026',
    bluesky: 'https://bsky.app/profile/eurovisconf.bsky.social',
    github: 'https://github.com/EuroVisConf',
  },
  relatedLinks: [
    { label: 'Eurographics Association', url: 'https://www.eurographics.org' },
    {
      label: 'Eurographics Digital Library (proceedings)',
      url: 'https://diglib.eg.org',
    },
  ],
  authorTemplate: '/assets/downloads/eurovis28-latex-template.zip',
  registrationExpected: 'to be announced',
  programExpected: 'to be announced',
};
