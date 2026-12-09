import type { ConferenceEdition } from '../data/archive';
import { archiveLandmasses, type GeoPoint } from '../data/europe-coastline';

export interface ArchivePoint {
  x: number;
  y: number;
}
export interface EditionHost extends ArchivePoint {
  key: string;
  city: string;
  country: string;
  years: number[];
  labels: string[];
  targetId: string;
  notes: string[];
  markerX: number;
  markerY: number;
  tooltipX: number;
  tooltipY: number;
  tooltipHeight: number;
  tooltipSide: 'left' | 'right';
}

const bounds = { west: -12, east: 20, south: 35, north: 62 };
export const archiveMapFrame = {
  left: 92,
  right: 668,
  top: 17,
  bottom: 503,
  viewBox: '92 17 576 486',
} as const;
export const archiveTooltip = { width: 165, gap: 14, padding: 6 } as const;
const latitudeScale =
  (archiveMapFrame.bottom - archiveMapFrame.top) /
  (bounds.north - bounds.south);
const longitudeScale = latitudeScale * Math.cos((49 * Math.PI) / 180);
const centreLongitude = (bounds.west + bounds.east) / 2;
const centreX = (archiveMapFrame.left + archiveMapFrame.right) / 2;
const markerOffsets: Record<string, ArchivePoint> = {
  Cagliari: { x: 2, y: -7 },
  Delft: { x: 0, y: 4 },
  Konstanz: { x: 4, y: 0 },
  Stuttgart: { x: 0, y: -4 },
  Vienna: { x: 0, y: 3 },
};

export function projectArchivePoint(
  latitude: number,
  longitude: number,
): ArchivePoint {
  return {
    x: centreX + (longitude - centreLongitude) * longitudeScale,
    y: archiveMapFrame.top + (bounds.north - latitude) * latitudeScale,
  };
}

function buildProjectedPath(points: GeoPoint[], closed: boolean): string {
  const path = points
    .map(({ latitude, longitude }, index) => {
      const point = projectArchivePoint(latitude, longitude);
      return `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)} ${point.y.toFixed(1)}`;
    })
    .join('');
  return `${path}${closed ? 'Z' : ''}`;
}

export function buildArchiveLandPaths(): string[] {
  return archiveLandmasses.map((landmass) =>
    buildProjectedPath(landmass, true),
  );
}

function hostKey(edition: ConferenceEdition): string {
  return `${edition.city
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()}-${edition.country.toLowerCase()}`;
}

export function groupEditionHosts(
  editions: ConferenceEdition[],
): EditionHost[] {
  const groups = new Map<string, ConferenceEdition[]>();
  for (const edition of editions)
    groups.set(hostKey(edition), [
      ...(groups.get(hostKey(edition)) ?? []),
      edition,
    ]);
  return [...groups.entries()].map(([key, records]) => {
    const sorted = [...records].sort((a, b) => b.year - a.year);
    const point = projectArchivePoint(sorted[0].latitude, sorted[0].longitude);
    const markerOffset = markerOffsets[sorted[0].city] ?? { x: 0, y: 0 };
    const marker = {
      markerX: point.x + markerOffset.x,
      markerY: point.y + markerOffset.y,
    };
    const tooltipHeight = 43 + sorted.length * 12;
    const tooltipSide = marker.markerX <= centreX ? 'right' : 'left';
    const desiredTooltipX =
      tooltipSide === 'right'
        ? marker.markerX + archiveTooltip.gap
        : marker.markerX - archiveTooltip.gap - archiveTooltip.width;
    const tooltipX = Math.max(
      archiveMapFrame.left + archiveTooltip.padding,
      Math.min(
        desiredTooltipX,
        archiveMapFrame.right - archiveTooltip.padding - archiveTooltip.width,
      ),
    );
    const desiredTooltipY = marker.markerY - tooltipHeight / 2;
    const tooltipY = Math.max(
      archiveMapFrame.top + archiveTooltip.padding,
      Math.min(
        desiredTooltipY,
        archiveMapFrame.bottom - archiveTooltip.padding - tooltipHeight,
      ),
    );
    return {
      key,
      city: sorted[0].city,
      country: sorted[0].country,
      years: sorted.map(({ year }) => year),
      labels: sorted.map(({ label }) => label),
      targetId: `edition-${sorted[0].year}`,
      notes: sorted.flatMap(({ note }) => (note ? [note] : [])),
      ...point,
      ...marker,
      tooltipX,
      tooltipY,
      tooltipHeight,
      tooltipSide,
    };
  });
}

export function groupEditionsByDecade(editions: ConferenceEdition[]) {
  const groups = new Map<number, ConferenceEdition[]>();
  for (const edition of editions) {
    const decade = Math.floor(edition.year / 10) * 10;
    groups.set(decade, [...(groups.get(decade) ?? []), edition]);
  }
  return [...groups.entries()]
    .sort(([a], [b]) => b - a)
    .map(([decade, records]) => ({
      decade,
      editions: [...records].sort((a, b) => b.year - a.year),
    }));
}
