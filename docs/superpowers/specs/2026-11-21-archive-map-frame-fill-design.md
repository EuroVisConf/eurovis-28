# Archive Map Frame-Fill Design

**Status:** Approved by continuation request on 2026-11-21

## Intent

Make the expanded eastern European geography meet the map frame cleanly instead
of ending at an internal sea-colored gutter.

## Approaches

- **Fill the existing compact figure (selected):** remove the SVG's nested 62rem
  cap and retain the figure's 68rem cap. This fixes the gutter without changing
  geography or page scale.
- Expand the generated geography again: rejected because the geometry already
  extends beyond the SVG; it cannot fill an HTML layout gutter.
- Paint the gutter as land: rejected because it would disguise the layout error
  and make the map geographically false.

## Design

Keep the existing cartographic palette, typography, projection, marker
placement, tooltips, and responsive mobile index. The map SVG uses the full
width of `.map-stage`; `.archive-map` remains centered and capped at 68rem,
preserving the requested compact section.
