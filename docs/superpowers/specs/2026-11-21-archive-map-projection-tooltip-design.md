# Archive Map Projection and Tooltip Design

**Status:** Approved 2026-11-21

## Intent

Correct the remaining east–west distortion in the archive map, reduce its visual
dominance on wide screens, and expose useful edition details directly at each
marker.

## Goals

- Apply a cosine-corrected equirectangular projection using 49°N as the standard
  parallel.
- Keep the existing Natural Earth geometry and exact geographic marker anchors.
- Cap the visible map stage at 62rem while retaining full-width responsive
  behavior below that size.
- Show an SVG-native tooltip on pointer hover and keyboard focus.
- Include city/country, conference edition label and year(s), and “Click for
  archive details.”
- Preserve marker click-through to the newest matching archive entry.

## Non-goals

- JavaScript tooltip positioning, modal dialogs, country labels, or a runtime
  mapping library.
- Changing the archive chronology or mobile city index.

## Approach

Scale longitudinal displacement by `cos(49°)` while retaining the current
latitude scale and vertical extent. Re-centre the projected longitude field
inside the existing viewport so the page layout does not become excessively
tall.

Render each tooltip as a fixed-size SVG group with a background rectangle and
three text lines. Position it to the left or right of its marker and clamp its
vertical origin to the frame. CSS reveals it for both `:hover` and `:focus`.

The map receives a centred stage wrapper with a 62rem maximum width. A native
`<title>` remains on every marker link as a baseline browser/accessibility
fallback.

## Visual treatment

Tooltips use the site’s ink, cream, blue, and orange tokens with square corners
and one crisp border. They are informational annotations, not product-style
cards. Motion is limited to an immediate opacity change triggered by user
interaction.
