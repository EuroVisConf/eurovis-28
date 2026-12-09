# Archive Map Coastline Design

**Status:** Approved 2026-11-21

## Intent

Replace the archive map's invented island polygon with a simple, recognisable
European coastline whose geometry uses the same geographic projection as the
host-city markers.

## Goals

- Keep the map a lightweight, native SVG.
- Plot coastline vertices and city coordinates through the same
  longitude/latitude projection.
- Show only coastlines and islands needed to read the host-city geography.
- Preserve archive links, marker styling, keyboard behavior, and the mobile city
  index.

## Non-goals

- Exact cartographic fidelity.
- Country borders, country names, labels, pan/zoom, or an external map library.

## Approach

Store a small set of simplified European landmass polygons as latitude/longitude
pairs and convert them to SVG path data with the existing archive projection.
This keeps the coastline maintainable and guarantees that markers and land use
one coordinate system.

An external tile map was rejected as too heavy and network-dependent. A
replacement hand-drawn SVG path in screen coordinates was rejected because it
could drift out of alignment with the marker projection again.

## Visual treatment

The sea remains pale blue and the land remains quiet cream with a restrained
coastline stroke. Great Britain, Ireland, mainland Europe, Scandinavia, Italy,
and the principal Mediterranean islands in the plotted extent remain
recognisable. Markers stay visually dominant.
