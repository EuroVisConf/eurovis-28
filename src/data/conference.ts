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
  registrationExpected: string;
  programExpected: string;
}

export const conference: ConferenceConfig = {
  name: 'EuroVis 2028',
  shortName: 'EuroVis',
  year: 2028,
  dateFallback: 'Dates to be announced',
  city: 'Paris',
  country: 'France',
  venue: 'Paris, France',
  timezone: 'Europe/Paris',
  description: 'The Eurographics Conference on Visualization',
  contact: 'conference@example.org',
  repositoryUrl: 'https://github.com/eurovis/',
  registrationExpected: 'to be announced',
  programExpected: 'to be announced',
};

