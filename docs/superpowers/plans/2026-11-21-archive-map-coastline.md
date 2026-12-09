# Archive Map Coastline Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the archive map's island polygon with simplified European
coastlines aligned to the host-city projection.

**Architecture:** Define maintainable landmass vertices in geographic
coordinates and convert them to SVG path data through `projectArchivePoint`.
Render the resulting paths in the existing responsive archive SVG without
changing marker behavior.

**Tech Stack:** Astro 5, TypeScript, native SVG, Vitest

**Spec:** `docs/superpowers/specs/2026-11-21-archive-map-coastline-design.md`

## Global Constraints

- No runtime mapping dependency or remote asset.
- No country borders, names, pan, or zoom.
- City markers and coastline vertices must use the same projection.
- Preserve archive links, keyboard behavior, marker styling, and the mobile city
  index.

## Review Focus

- Great Britain, Ireland, mainland Europe, Scandinavia, Italy, and principal
  islands remain recognisable.
- Host points remain within the existing 760 × 430 field and align with
  geographic coastlines.
- Multiple landmass paths remain decorative and excluded from the accessibility
  tree.
- Mobile behavior and marker hit targets remain unchanged.
- The template ZIP includes every new source, spec, and plan file.

---

### Task 1: Projection-aligned SVG coastlines

**Files:**

- Create: `src/data/europe-coastline.ts`
- Modify: `src/lib/archive.ts`
- Modify: `src/components/visualizations/ArchiveMap.astro`
- Modify: `tests/unit/archive.test.ts`
- Modify: `tests/e2e/site.spec.ts`
- Modify: `template-files.json`

**Interfaces:**

- Consumes:
  `projectArchivePoint(latitude: number, longitude: number): ArchivePoint`.
- Produces: `archiveLandmasses: GeoPoint[][]` and
  `buildArchiveLandPaths(): string[]`.

- [x] Write unit assertions that every landmass has at least three geographic
      vertices, produces a closed SVG path, and includes projected anchor
      coordinates for Great Britain, Ireland, mainland Europe, Scandinavia, and
      Italy.
- [x] Run `npm test -- tests/unit/archive.test.ts` and verify RED because the
      coastline interfaces do not exist.
- [x] Define the simplified landmass coordinates and implement
      `buildArchiveLandPaths()` using the existing projection.
- [x] Replace the single static land path with generated decorative fills and
      open coastline strokes, then update the caption.
- [x] Add a browser assertion that multiple coastline paths render while the
      existing Vienna archive navigation still works.
- [x] Add all new files to `template-files.json` and run the complete
      verification suite, root/subpath builds, link checks, and ZIP integrity
      check.
