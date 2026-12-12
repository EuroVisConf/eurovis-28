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
  timezone: string;
  description: string;
  contact: string;
  repositoryUrl: string;
  /** Where visitors report website problems (e.g. the repository's new-issue form). */
  issueUrl: string;
  /** Official social profiles; leave a value empty to hide that network. */
  socials: Partial<Record<SocialNetwork, string>>;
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
  timezone: 'Europe/Paris',
  description: 'The Eurographics Conference on Visualization',
  contact: 'conference@example.org',
  repositoryUrl: 'https://github.com/EuroVisConf/eurovis-28',
  issueUrl: 'https://github.com/EuroVisConf/eurovis-28/issues/new',
  socials: {
    linkedin: '',
    bluesky: '',
    github: 'https://github.com/EuroVisConf',
  },
  registrationExpected: 'to be announced',
  programExpected: 'to be announced',
};
