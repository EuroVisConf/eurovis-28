# Natural Earth Archive Map Design

**Status:** Approved 2026-11-21

## Intent

Replace the visibly distorted hand-built archive geography with a recognisable,
lightweight European map derived from Natural Earth 1:50m land data.

## Goals

- Preserve a native, responsive SVG with no runtime map library or network
  request.
- Generate simplified geographic rings from Natural Earth land geometry and
  commit only the resulting TypeScript data.
- Use one projection for both land and host-city markers.
- Correct the stretched map field so longitude and latitude degrees use the same
  screen scale.
- Render coastlines only: no country boundaries, country names, or
  administrative labels.
- Preserve archive links, focus behavior, legend, and the mobile city index.

## Non-goals

- Pan, zoom, tiles, terrain, exact survey-scale coastlines, or interactive
  labels.
- Shipping GIS tooling or raw shapefiles with the website.

## Approach

Use Natural Earth 1:50m land polygons as a public-domain geographic source. Clip
outside the visible archive extent, simplify while preserving topology, and
generate geographic rings in `src/data/europe-coastline.ts`. At build time, the
existing archive projection turns those rings into SVG paths. Crop closures
remain outside the visible viewBox so no false political borders appear.

The map field changes to an equal-degree equirectangular projection. This avoids
the current horizontal stretching while keeping the implementation transparent
and deterministic.

## Visual treatment

Pale blue sea, quiet cream land, and one restrained coastline stroke. Markers
remain the dominant visual layer. Great Britain, Ireland, Iberia, Scandinavia,
Italy, Sicily, Sardinia, Corsica, and the Adriatic coastline must be immediately
recognisable.
