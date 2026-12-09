# Archive Map Edge-Clip Repair Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans
> to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** Remove the visible straight coastline seam caused by the old 22°E
Natural Earth source clip.

**Architecture:** Widen the generator's source window and regenerate the
committed TypeScript geometry from the same Natural Earth 1:50m source. Pin the
behavior with a geometry-level regression test while leaving the visible
projection and interaction model unchanged.

**Tech Stack:** Python, GeoPandas, Shapely, TypeScript, Vitest, native SVG

**Spec:** `docs/superpowers/specs/2026-11-21-archive-map-edge-clip-design.md`

## Global Constraints

- Preserve the current map projection, viewport, markers, and tooltips.
- Keep generated data dependency-free at runtime.
- Use the existing Natural Earth 1:50m countries-with-lakes source.

## Review Focus

- No constant-longitude polygon edge is visible inside the SVG frame.
- Scandinavia, Greece, and the eastern continental landmass retain natural
  silhouettes near the viewport.
- Existing host anchors and marker collision guarantees remain unchanged.
- Generated size remains appropriate for the downloadable template.
- Root and `/web/` builds continue to resolve all links.

---

### Task 1: Regenerate coastlines beyond the visible frame

**Files:**

- Modify: `scripts/generate-europe-coastline.py`
- Modify: `src/data/europe-coastline.ts`
- Modify: `tests/unit/archive.test.ts`
- Modify: `template-files.json`

**Interfaces:**

- Consumes: Natural Earth 1:50m admin-0 countries-with-lakes shapefile.
- Produces: `archiveLandmasses: GeoPoint[][]` with source clipping outside the
  visible projection.

- [x] Write a failing unit assertion rejecting long constant-longitude polygon
      segments that project inside the visible map frame.
- [x] Run the focused archive tests and verify the current 22°E seam fails.
- [x] Expand `SOURCE_CLIP` eastward and regenerate
      `src/data/europe-coastline.ts` from the existing Natural Earth source.
- [x] Run focused and complete test suites, Astro diagnostics, root/subpath
      builds, link checks, and ZIP verification.
- [x] Render and inspect the corrected archive SVG at desktop and narrow widths.
