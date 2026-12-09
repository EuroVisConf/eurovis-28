# Archive Map Projection and Tooltip Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Correct the archive map’s proportions, contain its wide-screen size,
and add accessible marker details.

**Architecture:** Extend the shared archive projection with a 49°N longitude
correction and expose deterministic tooltip placement from the host model.
Render SVG-native tooltip groups and wrap the map in a capped responsive stage
without adding JavaScript.

**Tech Stack:** Astro 5, TypeScript, native SVG, Vitest, Playwright

**Spec:**
`docs/superpowers/specs/2026-11-21-archive-map-projection-tooltip-design.md`

## Global Constraints

- Natural Earth geometry and city source coordinates remain unchanged.
- Longitude is corrected with `cos(49°)` and latitude keeps the current
  18px/degree scale.
- Map stage maximum width is 62rem.
- Tooltips appear on hover and keyboard focus without JavaScript.
- Marker click-through and the mobile city index remain unchanged.

## Review Focus

- Britain, France, Iberia, Italy, and Scandinavia no longer look vertically
  squashed.
- Tooltip boxes remain inside the geographic viewport at every edge marker.
- Repeat hosts display all years without overflowing the tooltip.
- Keyboard focus reveals the same information as pointer hover.
- Tooltips do not intercept marker clicks or appear in the mobile city list.

---

### Task 1: Corrected projection and marker tooltips

**Files:**

- Modify: `src/lib/archive.ts`
- Modify: `src/components/visualizations/ArchiveMap.astro`
- Modify: `tests/unit/archive.test.ts`
- Modify: `tests/e2e/site.spec.ts`
- Modify: `template-files.json`

**Interfaces:**

- Consumes: `projectArchivePoint()` and grouped `EditionHost` records.
- Produces: corrected projected points plus deterministic `tooltipX`,
  `tooltipY`, `tooltipSide`, and edition labels.

- [x] Write failing unit assertions for the `cos(49°)` longitude scale, centered
      frame, tooltip clamping, and edition labels.
- [x] Run focused archive tests and verify RED against the current equal-degree
      projection/model.
- [x] Implement the corrected projection and tooltip metadata without moving
      true geographic anchors.
- [x] Add the capped map stage, SVG tooltip markup, hover/focus states, native
      titles, and responsive rules.
- [x] Add browser assertions for tooltip content/focus visibility and preserved
      click-through.
- [x] Render desktop and narrow artifacts, then run all checks, deployment
      builds, link validation, and ZIP integrity verification.
