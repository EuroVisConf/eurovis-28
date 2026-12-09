export interface ConferenceEdition {
  year: number;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  label: string;
  url?: string;
  archived?: boolean;
  note?: string;
}

// Approximate city-centre coordinates. Edition/link provenance:
// https://eurovis27.github.io/web/archive/ (1990–2026); Stuttgart 2027 added for this 2028 template.
export const conferenceEditions: ConferenceEdition[] = [
  { year: 2027, city: 'Stuttgart', country: 'Germany', latitude: 48.78, longitude: 9.18, label: 'EuroVis 2027', url: 'https://eurovis27.github.io/web/' },
  { year: 2026, city: 'Nottingham', country: 'United Kingdom', latitude: 52.95, longitude: -1.15, label: 'EuroVis 2026', url: 'https://eurovis.org.uk/' },
  { year: 2025, city: 'Luxembourg City', country: 'Luxembourg', latitude: 49.61, longitude: 6.13, label: 'EuroVis 2025', url: 'https://www.eurovis2025.lu/' },
  { year: 2024, city: 'Odense', country: 'Denmark', latitude: 55.4, longitude: 10.39, label: 'EuroVis 2024' },
  { year: 2023, city: 'Leipzig', country: 'Germany', latitude: 51.34, longitude: 12.37, label: 'EuroVis 2023', url: 'https://conferences.eg.org/eurovis2023/' },
  { year: 2022, city: 'Rome', country: 'Italy', latitude: 41.9, longitude: 12.5, label: 'EuroVis 2022', url: 'https://web.archive.org/web/20240526123404/https://conferences.eg.org/eurovis2022/', archived: true },
  { year: 2021, city: 'Zürich', country: 'Switzerland', latitude: 47.38, longitude: 8.54, label: 'EuroVis 2021', url: 'https://files.ifi.uzh.ch/webarchives/eurovis21.ifi.uzh.ch/', note: 'Zürich was the host city; the conference was held virtually.' },
  { year: 2020, city: 'Norrköping', country: 'Sweden', latitude: 58.59, longitude: 16.19, label: 'Eurographics & EuroVis 2020', url: 'https://conferences.eg.org/egev20/', note: 'Norrköping was the host city; the conference was held virtually.' },
  { year: 2019, city: 'Porto', country: 'Portugal', latitude: 41.15, longitude: -8.61, label: 'EuroVis 2019', url: 'https://web.archive.org/web/*/eurovis2019.org', archived: true },
  { year: 2018, city: 'Brno', country: 'Czech Republic', latitude: 49.2, longitude: 16.61, label: 'EuroVis 2018', url: 'https://eurovis2018.fi.muni.cz/' },
  { year: 2017, city: 'Barcelona', country: 'Spain', latitude: 41.39, longitude: 2.17, label: 'EuroVis 2017', url: 'https://web.archive.org/web/*/eurovis2017.virvig.eu', archived: true },
  { year: 2016, city: 'Groningen', country: 'The Netherlands', latitude: 53.22, longitude: 6.57, label: 'EuroVis 2016', url: 'https://web.archive.org/web/*/eurovis2016.org', archived: true },
  { year: 2015, city: 'Cagliari', country: 'Italy', latitude: 39.22, longitude: 9.12, label: 'EuroVis 2015', url: 'https://web.archive.org/web/20160127025147/http://www.eurovis2015.it/', archived: true },
  { year: 2014, city: 'Swansea', country: 'United Kingdom', latitude: 51.62, longitude: -3.94, label: 'EuroVis 2014', url: 'https://web.archive.org/web/*/eurovis.swansea.ac.uk', archived: true },
  { year: 2013, city: 'Leipzig', country: 'Germany', latitude: 51.34, longitude: 12.37, label: 'EuroVis 2013', url: 'https://web.archive.org/web/*/eurovis2013.de', archived: true },
  { year: 2012, city: 'Vienna', country: 'Austria', latitude: 48.21, longitude: 16.37, label: 'EuroVis 2012', url: 'https://www.cg.tuwien.ac.at/eurovis2012/' },
  { year: 2011, city: 'Bergen', country: 'Norway', latitude: 60.3932, longitude: 5.3245, label: 'EuroVis 2011', url: 'https://web.archive.org/web/*/eurovis2011.org', archived: true },
  { year: 2010, city: 'Bordeaux', country: 'France', latitude: 44.84, longitude: -0.58, label: 'EuroVis 2010', url: 'https://eurovis2010.labri.fr/' },
  { year: 2009, city: 'Berlin', country: 'Germany', latitude: 52.52, longitude: 13.4, label: 'EuroVis 2009', url: 'https://web.archive.org/web/*/eurovis09.org', archived: true },
  { year: 2008, city: 'Eindhoven', country: 'The Netherlands', latitude: 51.44, longitude: 5.48, label: 'EuroVis 2008', url: 'https://web.archive.org/web/*/eurovis2008.nl', archived: true },
  { year: 2007, city: 'Norrköping', country: 'Sweden', latitude: 58.59, longitude: 16.19, label: 'EuroVis 2007' },
  { year: 2006, city: 'Lisbon', country: 'Portugal', latitude: 38.72, longitude: -9.14, label: 'EuroVis 2006', url: 'https://web.archive.org/web/*/eurovis2006.org', archived: true },
  { year: 2005, city: 'Leeds', country: 'United Kingdom', latitude: 53.8, longitude: -1.55, label: 'EuroVis 2005', url: 'https://web.archive.org/web/20141223223334/http://www.comp.leeds.ac.uk/eurovis/', archived: true },
  { year: 2004, city: 'Konstanz', country: 'Germany', latitude: 47.66, longitude: 9.18, label: 'VisSym 2004' },
  { year: 2003, city: 'Grenoble', country: 'France', latitude: 45.19, longitude: 5.72, label: 'VisSym 2003' },
  { year: 2002, city: 'Barcelona', country: 'Spain', latitude: 41.39, longitude: 2.17, label: 'VisSym 2002' },
  { year: 2001, city: 'Ascona', country: 'Switzerland', latitude: 46.15, longitude: 8.77, label: 'VisSym 2001' },
  { year: 2000, city: 'Amsterdam', country: 'The Netherlands', latitude: 52.37, longitude: 4.9, label: 'VisSym 2000' },
  { year: 1999, city: 'Vienna', country: 'Austria', latitude: 48.21, longitude: 16.37, label: 'VisSym 1999' },
  { year: 1998, city: 'Blaubeuren', country: 'Germany', latitude: 48.41, longitude: 9.78, label: 'EG ViSC 1998' },
  { year: 1997, city: 'Boulogne-sur-Mer', country: 'France', latitude: 50.73, longitude: 1.61, label: 'EG ViSC 1997' },
  { year: 1996, city: 'Prague', country: 'Czech Republic', latitude: 50.08, longitude: 14.44, label: 'EG ViSC 1996' },
  { year: 1995, city: 'Chia', country: 'Italy', latitude: 38.9, longitude: 8.88, label: 'EG ViSC 1995' },
  { year: 1994, city: 'Rostock', country: 'Germany', latitude: 54.09, longitude: 12.14, label: 'EG ViSC 1994' },
  { year: 1993, city: 'Abingdon', country: 'United Kingdom', latitude: 51.67, longitude: -1.28, label: 'EG ViSC 1993' },
  { year: 1992, city: 'Viareggio', country: 'Italy', latitude: 43.87, longitude: 10.25, label: 'EG ViSC 1992' },
  { year: 1991, city: 'Delft', country: 'The Netherlands', latitude: 52.01, longitude: 4.36, label: 'EG ViSC 1991' },
  { year: 1990, city: 'Clamart', country: 'France', latitude: 48.8, longitude: 2.27, label: 'EG ViSC 1990' },
];

