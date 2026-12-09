# Natural Earth Archive Map Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the distorted hand-built archive map with simplified Natural
Earth coastline geometry and a non-stretched shared projection.

**Architecture:** Run a one-time generator against Natural Earth 1:50m land
data, committing only simplified geographic rings. `projectArchivePoint()`
remains the single coordinate transform for generated land paths and host
markers, with an equal-degree map frame.

**Tech Stack:** Astro 5, TypeScript, native SVG, Vitest, one-time Python/Shapely
generation

**Spec:**
`docs/superpowers/specs/2026-11-21-natural-earth-archive-map-design.md`

## Global Constraints

- No runtime mapping dependency, raw shapefile, or remote request.
- Natural Earth 1:50m land data is the geographic source.
- No country borders, country names, pan, zoom, or administrative labels.
- Coastlines and markers use `projectArchivePoint()`.
- Longitude and latitude degrees use the same screen scale.
- Archive navigation and mobile behavior remain unchanged.

## Review Focus

- Europe is recognisable at desktop and narrow widths without looking stretched.
- Crop closures remain outside the visible field and do not appear as borders.
- Every host city lies on generated land geometry after simplification.
- Small islands hosting editions remain present, particularly Sardinia.
- SVG output and template packaging remain deterministic.

---

### Task 1: Source-derived European geography

**Files:**

- Replace: `src/data/europe-coastline.ts`
- Modify: `src/lib/archive.ts`
- Modify: `src/components/visualizations/ArchiveMap.astro`
- Modify: `tests/unit/archive.test.ts`
- Modify: `tests/e2e/site.spec.ts`
- Modify: `THIRD_PARTY_NOTICES.md`
- Modify: `template-files.json`

**Interfaces:**

- Consumes: Natural Earth 1:50m land polygons during one-time generation.
- Produces: `archiveLandmasses: GeoPoint[][]`,
  `buildArchiveLandPaths(): string[]`, and equal-scale `projectArchivePoint()`
  output.

- [x] Write failing unit assertions for equal longitude/latitude scale, detailed
      generated land rings, all host coordinates on land, and paths without
      visible crop closures.
- [x] Run the focused archive tests and verify RED against the stretched
      hand-built model.
- [x] Generate simplified geographic rings from Natural Earth 1:50m land data
      clipped beyond the visible extent.
- [x] Replace the hand-built data, remove the separate synthetic coastline
      model, and render generated land exteriors with fill and coastline stroke.
- [x] Update the SVG viewport, grid, caption, browser assertions, source notice,
      and template manifest.
- [x] Render the compiled map for visual review, then run all checks,
      root/subpath builds, link checks, and ZIP integrity verification.
