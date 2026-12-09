import { describe, expect, it } from 'vitest';
import { conferenceEditions } from '../../src/data/archive';
import { archiveLandmasses } from '../../src/data/europe-coastline';
import {
  archiveMapFrame,
  buildArchiveLandPaths,
  groupEditionHosts,
  groupEditionsByDecade,
  projectArchivePoint,
} from '../../src/lib/archive';

describe('EuroVis archive model', () => {
  it('preserves one complete descending edition sequence from 2027 to 1990', () => {
    expect(conferenceEditions).toHaveLength(38);
    expect(conferenceEditions.map(({ year }) => year)).toEqual(
      Array.from({ length: 38 }, (_, index) => 2027 - index),
    );
    expect(new Set(conferenceEditions.map(({ year }) => year)).size).toBe(38);
  });

  it('keeps geographic and link data valid', () => {
    for (const edition of conferenceEditions) {
      expect(edition.latitude).toBeGreaterThanOrEqual(35);
      expect(edition.latitude).toBeLessThanOrEqual(62);
      expect(edition.longitude).toBeGreaterThanOrEqual(-12);
      expect(edition.longitude).toBeLessThanOrEqual(20);
      if (edition.url) expect(() => new URL(edition.url!)).not.toThrow();
    }
  });

  it('uses the preserved official destinations and labels virtual hosts', () => {
    expect(conferenceEditions.find(({ year }) => year === 2022)?.url).toBe(
      'https://web.archive.org/web/20240526123404/https://conferences.eg.org/eurovis2022/',
    );
    expect(conferenceEditions.find(({ year }) => year === 2021)).toMatchObject({
      url: 'https://files.ifi.uzh.ch/webarchives/eurovis21.ifi.uzh.ch/',
      note: 'Zürich was the host city; the conference was held virtually.',
    });
    expect(conferenceEditions.find(({ year }) => year === 2015)?.url).toBe(
      'https://web.archive.org/web/20160127025147/http://www.eurovis2015.it/',
    );
    expect(conferenceEditions.find(({ year }) => year === 2005)?.url).toBe(
      'https://web.archive.org/web/20141223223334/http://www.comp.leeds.ac.uk/eurovis/',
    );
  });

  it('uses Bergen city-centre coordinates rather than the former rounded latitude', () => {
    expect(
      conferenceEditions.find(({ city }) => city === 'Bergen'),
    ).toMatchObject({ latitude: 60.3932, longitude: 5.3245 });
  });

  it('groups repeat hosts under a normalized key and targets their newest edition', () => {
    const hosts = groupEditionHosts(conferenceEditions);
    const vienna = hosts.find((host) => host.city === 'Vienna');
    const norrkoping = hosts.find((host) => host.city === 'Norrköping');
    expect(vienna).toMatchObject({
      years: [2012, 1999],
      targetId: 'edition-2012',
    });
    expect(norrkoping).toMatchObject({
      years: [2020, 2007],
      targetId: 'edition-2020',
    });
  });

  it('keeps plotted host centres outside neighbouring marker hit areas', () => {
    const hosts = groupEditionHosts(conferenceEditions);
    for (let index = 0; index < hosts.length; index += 1)
      for (let other = index + 1; other < hosts.length; other += 1) {
        expect(
          Math.hypot(
            hosts[index].markerX - hosts[other].markerX,
            hosts[index].markerY - hosts[other].markerY,
          ),
          `${hosts[index].city}/${hosts[other].city}`,
        ).toBeGreaterThanOrEqual(12);
      }
  });

  it('keeps repeat-host rings clear of neighbouring marker faces', () => {
    const hosts = groupEditionHosts(conferenceEditions);
    for (let index = 0; index < hosts.length; index += 1)
      for (let other = index + 1; other < hosts.length; other += 1) {
        if (hosts[index].years.length === 1 && hosts[other].years.length === 1)
          continue;
        const firstRadius = hosts[index].years.length > 1 ? 14 : 6;
        const secondRadius = hosts[other].years.length > 1 ? 14 : 6;
        expect(
          Math.hypot(
            hosts[index].markerX - hosts[other].markerX,
            hosts[index].markerY - hosts[other].markerY,
          ),
          `${hosts[index].city}/${hosts[other].city}`,
        ).toBeGreaterThanOrEqual(firstRadius + secondRadius);
      }
  });

  it('keeps every geographic anchor at its projected city coordinate', () => {
    for (const host of groupEditionHosts(conferenceEditions)) {
      const edition = conferenceEditions.find(
        ({ city, country }) => city === host.city && country === host.country,
      )!;
      expect({ x: host.x, y: host.y }).toEqual(
        projectArchivePoint(edition.latitude, edition.longitude),
      );
    }
  });

  it('provides edition labels and clamps every tooltip inside the map viewport', () => {
    const hosts = groupEditionHosts(conferenceEditions);
    expect(hosts.find((host) => host.city === 'Vienna')?.labels).toEqual([
      'EuroVis 2012',
      'VisSym 1999',
    ]);
    for (const host of hosts) {
      expect(host.tooltipX).toBeGreaterThanOrEqual(archiveMapFrame.left + 6);
      expect(host.tooltipX + 165).toBeLessThanOrEqual(
        archiveMapFrame.right - 6,
      );
      expect(host.tooltipY).toBeGreaterThanOrEqual(archiveMapFrame.top + 6);
      expect(host.tooltipY + host.tooltipHeight).toBeLessThanOrEqual(
        archiveMapFrame.bottom - 6,
      );
      expect(['left', 'right']).toContain(host.tooltipSide);
    }
  });

  it('projects every city inside the 760 by 520 map field', () => {
    for (const edition of conferenceEditions) {
      const point = projectArchivePoint(edition.latitude, edition.longitude);
      expect(point.x).toBeGreaterThanOrEqual(92);
      expect(point.x).toBeLessThanOrEqual(668);
      expect(point.y).toBeGreaterThanOrEqual(35);
      expect(point.y).toBeLessThanOrEqual(485);
    }
  });

  it('corrects longitude scale for the 49 degree north standard parallel', () => {
    const origin = projectArchivePoint(45, 0);
    const east = projectArchivePoint(45, 1);
    const north = projectArchivePoint(46, 0);
    expect(east.x - origin.x).toBeCloseTo(
      (origin.y - north.y) * Math.cos((49 * Math.PI) / 180),
      5,
    );
    const west = projectArchivePoint(45, -12);
    const eastEdge = projectArchivePoint(45, 20);
    expect((west.x + eastEdge.x) / 2).toBeCloseTo(380, 5);
  });

  it('leaves geographic context north of Bergen instead of clipping its marker', () => {
    expect(projectArchivePoint(60, 5.32).y).toBeGreaterThan(35);
    expect(archiveLandmasses.flat().some(({ latitude }) => latitude > 62)).toBe(
      true,
    );
  });

  it('uses the geographic frame itself as the SVG viewport', () => {
    expect(archiveMapFrame).toEqual({
      left: 92,
      right: 668,
      top: 17,
      bottom: 503,
      viewBox: '92 17 576 486',
    });
  });

  it('builds closed European landmasses with the same projection as host cities', () => {
    expect(archiveLandmasses.length).toBeGreaterThanOrEqual(7);
    expect(archiveLandmasses.every((landmass) => landmass.length >= 3)).toBe(
      true,
    );

    const paths = buildArchiveLandPaths();
    expect(paths).toHaveLength(archiveLandmasses.length);
    expect(
      paths.every(
        (path) =>
          /^M-?\d+(?:\.\d+)? -?\d+(?:\.\d+)?L/.test(path) && path.endsWith('Z'),
      ),
    ).toBe(true);

    expect(paths.every((path) => path.endsWith('Z'))).toBe(true);
  });

  it('retains source-derived coastline detail after simplification', () => {
    const vertexCount = archiveLandmasses.reduce(
      (total, landmass) => total + landmass.length,
      0,
    );
    expect(archiveLandmasses.length).toBeGreaterThan(20);
    expect(vertexCount).toBeGreaterThan(500);
    expect(
      Math.max(...archiveLandmasses.map((landmass) => landmass.length)),
    ).toBeGreaterThan(100);
  });

  it('keeps source-clip walls outside the visible map frame', () => {
    const visibleWalls = archiveLandmasses.flatMap((landmass) =>
      landmass.flatMap((point, index) => {
        const next = landmass[(index + 1) % landmass.length];
        const projected = projectArchivePoint(point.latitude, point.longitude);
        const projectedNext = projectArchivePoint(
          next.latitude,
          next.longitude,
        );
        return Math.abs(point.longitude - next.longitude) < 0.00001 &&
          Math.abs(point.latitude - next.latitude) >= 2 &&
          projected.x > archiveMapFrame.left + 2 &&
          projected.x < archiveMapFrame.right - 2 &&
          Math.max(projected.y, projectedNext.y) > archiveMapFrame.top + 2 &&
          Math.min(projected.y, projectedNext.y) < archiveMapFrame.bottom - 2
          ? [
              {
                longitude: point.longitude,
                from: point.latitude,
                to: next.latitude,
              },
            ]
          : [];
      }),
    );
    expect(visibleWalls).toEqual([]);
  });

  it('keeps every host coordinate on a simplified landmass', () => {
    const isInside = (
      point: { latitude: number; longitude: number },
      polygon: (typeof archiveLandmasses)[number],
    ) => {
      let inside = false;
      for (
        let index = 0, previous = polygon.length - 1;
        index < polygon.length;
        previous = index, index += 1
      ) {
        const currentPoint = polygon[index];
        const previousPoint = polygon[previous];
        if (
          currentPoint.latitude > point.latitude !==
            previousPoint.latitude > point.latitude &&
          point.longitude <
            ((previousPoint.longitude - currentPoint.longitude) *
              (point.latitude - currentPoint.latitude)) /
              (previousPoint.latitude - currentPoint.latitude) +
              currentPoint.longitude
        )
          inside = !inside;
      }
      return inside;
    };

    const distanceToSegment = (
      point: { latitude: number; longitude: number },
      start: typeof point,
      end: typeof point,
    ) => {
      const dx = end.longitude - start.longitude;
      const dy = end.latitude - start.latitude;
      const lengthSquared = dx * dx + dy * dy;
      const ratio =
        lengthSquared === 0
          ? 0
          : Math.max(
              0,
              Math.min(
                1,
                ((point.longitude - start.longitude) * dx +
                  (point.latitude - start.latitude) * dy) /
                  lengthSquared,
              ),
            );
      return Math.hypot(
        point.longitude - (start.longitude + ratio * dx),
        point.latitude - (start.latitude + ratio * dy),
      );
    };
    const touchesCoast = (
      point: { latitude: number; longitude: number },
      polygon: (typeof archiveLandmasses)[number],
    ) =>
      polygon.some(
        (vertex, index) =>
          distanceToSegment(
            point,
            vertex,
            polygon[(index + 1) % polygon.length],
          ) <= 0.04,
      );

    const offshoreHosts = conferenceEditions.filter(
      (edition) =>
        !archiveLandmasses.some(
          (landmass) =>
            isInside(edition, landmass) || touchesCoast(edition, landmass),
        ),
    );
    expect(offshoreHosts.map(({ city }) => city)).toEqual([]);
  });

  it('closes generated rings beyond the visible crop instead of drawing map-edge borders', () => {
    const vertices = archiveLandmasses.flat();
    expect(vertices.some(({ longitude }) => longitude > 20)).toBe(true);
    expect(vertices.some(({ latitude }) => latitude > 60)).toBe(true);
  });

  it('groups editions by decade with the newest decade first', () => {
    const groups = groupEditionsByDecade(conferenceEditions);
    expect(groups.map((group) => group.decade)).toEqual([
      2020, 2010, 2000, 1990,
    ]);
    expect(groups[0].editions.map(({ year }) => year)).toEqual([
      2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020,
    ]);
  });
});
