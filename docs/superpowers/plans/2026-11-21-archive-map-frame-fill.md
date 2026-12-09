# Archive Map Frame-Fill Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans
> to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** Remove the inner desktop gutter so the map SVG fills its compact
archive frame.

**Architecture:** Keep the 68rem figure cap as the sole desktop size constraint
and make the child SVG width 100%. Add a browser assertion comparing the
rendered stage and SVG widths.

**Tech Stack:** Astro, CSS, Playwright

**Spec:** `docs/superpowers/specs/2026-11-21-archive-map-frame-fill-design.md`

## Global Constraints

- Preserve the map projection, geometry, markers, tooltips, and mobile city
  index.
- Preserve the overall 68rem figure cap.
- Add no JavaScript or runtime dependency.

## Review Focus

- No desktop gutter appears between the SVG edge and map stage.
- The complete figure remains smaller than the page container.
- Narrow layouts remain full-width and overflow-free.
- Tooltip clamping remains relative to the unchanged SVG viewBox.

---

### Task 1: Fill the compact frame

**Files:**

- Modify: `src/components/visualizations/ArchiveMap.astro`
- Modify: `tests/e2e/site.spec.ts`
- Modify: `template-files.json`

**Interfaces:**

- Consumes: `.archive-map`, `.map-stage`, and `.map-plot` rendered geometry.
- Produces: equal rendered widths for the map stage and SVG on desktop.

- [x] Add a browser assertion that `.map-stage` and `.map-plot` have equal
      desktop widths.
- [x] Verify the existing 62rem child cap reproduces the width mismatch.
- [x] Change the SVG to `width:100%` while retaining the 68rem figure cap.
- [x] Run checks, builds, link validation, ZIP validation, and visual
      inspection.
