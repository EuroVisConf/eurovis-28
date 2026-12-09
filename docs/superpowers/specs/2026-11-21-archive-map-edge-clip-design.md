# Archive Map Edge-Clip Repair Design

**Status:** Approved by continuation request on 2026-11-21

## Intent

Remove the artificial eastern wall revealed by the corrected map projection
while preserving the accurate host locations, compact section size, tooltip
behavior, and Natural Earth visual treatment.

## Approach

Regenerate the committed Natural Earth coastline geometry from the same 1:50m
source with a wider source clip. The visible archive projection remains
unchanged; source clipping moves safely beyond the SVG viewport so connected
continental land exits at the frame edge rather than ending on a straight line
inside it.

## Constraints

- Retain the 49°N cosine-corrected projection and existing city coordinates.
- Keep country borders and labels absent.
- Keep the current map frame, responsive sizing, markers, and tooltips.
- Continue committing generated coastline geometry so the site has no runtime
  map dependency.
- Add a regression test that detects source-clip wall segments visible inside
  the map frame.

## Visual direction

The map remains a quiet conference-archive visualization: pale blue sea, warm
paper land, fine cartographic strokes, and compact data markers. The repair adds
geographic breathing room without introducing decorative detail or changing the
established typography.
