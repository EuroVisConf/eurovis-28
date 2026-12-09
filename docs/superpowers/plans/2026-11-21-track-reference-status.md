# Track Reference Status Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans
> to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** Add the complete 2027 track set and distinguish confirmed current
information from previous-year planning references.

**Architecture:** Extend track frontmatter with validated edition/provenance
fields, add the three missing track and call records, and render one reusable
status pill in comparison and detail contexts. Keep reference dates in call
Markdown and preserve the existing deadline provenance model.

**Tech Stack:** Astro content collections, Markdown, Zod, Astro components,
Vitest, Playwright

**Spec:** `docs/superpowers/specs/2026-11-21-track-reference-status-design.md`

## Global Constraints

- Seven track Markdown records and seven matching call records.
- All inherited details remain explicitly labeled as 2027 references until
  confirmed for 2028.
- Reference status requires a year and official provenance URL.
- Status text may not rely on color alone.

## Review Focus

- Missing or mismatched track/call IDs fail tests or build validation.
- Reference records cannot omit provenance.
- No track detail page links to a missing call.
- Mobile comparison remains usable with seven rows.
- Pills remain legible and semantically explicit in both states.

---

### Task 1: Complete and label the track landscape

**Files:**

- Create: `src/components/content/EditionStatusPill.astro`
- Create: `src/content/tracks/panels-tutorials.md`
- Create: `src/content/tracks/workshops.md`
- Create: `src/content/tracks/dirk-bartz-prize.md`
- Create: `src/content/calls/panels-tutorials.md`
- Create: `src/content/calls/workshops.md`
- Create: `src/content/calls/dirk-bartz-prize.md`
- Create: `tests/unit/tracks.test.ts`
- Modify: `src/content.config.ts`
- Modify: existing `src/content/tracks/*.md`
- Modify: `src/pages/calls/index.astro`
- Modify: `src/pages/tracks/[id].astro`
- Modify: `tests/e2e/site.spec.ts`
- Modify: `template-files.json`

**Interfaces:**

- Consumes: structured track/call Markdown and official EuroVis 2027 provenance
  URLs.
- Produces: validated edition metadata and `EditionStatusPill` rendering.

- [x] Write failing tests for the seven IDs, matching calls, and reference
      provenance.
- [x] Extend the collection schema and add/update Markdown records.
- [x] Render the reusable year-only pill and calls-page reference key.
- [x] Add browser assertions for the seven rows and reference labels.
- [x] Run complete diagnostics, tests, builds, link checks, ZIP validation, and
      built-output inspection. (Interactive browser execution remains delegated
      to CI because this sandbox rejects localhost listeners.)
