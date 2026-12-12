# Palette utilities, new logos, and 2027 detach — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Re-skin the site with the EuroVis 2028 palette through utility
classes, install the new logos and a simplified favicon, and remove all source
links to the 2027 site while keeping reference labels.

**Architecture:** `theme.ts` owns a tiered palette (`primary`, `accent`,
`callout`, `paper`) emitted as CSS variables on `<html>`. A global
`utilities.css` maps each token to `bg-/text-/border-/fill-/stroke-` classes.
During migration old `--color-*` names alias palette vars, then are removed.

**Tech Stack:** Astro 5, TypeScript, Vitest, plain CSS.

**Specs:**
`docs/superpowers/specs/2026-12-12-palette-utility-classes-design.md`,
`docs/superpowers/specs/2026-12-12-standalone-site-detach-design.md`

## Global Constraints

- Palette values exactly as the spec table; `primary-50` =
  `color-mix(in srgb, #b1cfdf 35%, #ffffff)` precomputed to a hex in `theme.ts`.
- Sand (`callout-*`) only on template download, reviewer guidelines, deadlines.
- No color literal (hex, `rgb()`, `hsl()`, `white`, `black` as a color value) in
  `src/**` outside `src/data/theme.ts`, except lines tagged `palette-exempt`.
- Text pairs meet WCAG AA; never `callout-700` text on `callout-100`.
- `pathFor`/`assetPath` deployment, no-JS rendering, reduced motion unchanged.

## Review Focus

- Astro scoped rules (`.x[data-astro-cid]`, specificity 0,2,0) beat a global
  utility on the same element: when a utility is added in markup, the scoped
  color declaration must be deleted.
- Translucent colors (`rgb(... / 28%)`) become
  `color-mix(in srgb, var(--T) N%, transparent)`.
- Focus ring must remain visible on the dark hero band (accent-400 there).
- Template download button contrast on hover/active states.
- Reference deadlines still show "Planning reference from 2027" after
  `provenanceUrl` removal.

---

### Task 1: Palette tokens and utility classes

**Files:** Modify `src/data/theme.ts`, `src/styles/tokens.css`,
`src/styles/global.css`; Create `src/styles/utilities.css`; Test
`tests/unit/theme.test.ts`.

**Produces:** `palette: Record<PaletteToken, string>`,
`paletteTokens: PaletteToken[]`, `themeCss(): string` emitting
`--<token>:<hex>`; classes `.bg-T .text-T .border-T .fill-T .stroke-T`.

- [ ] Test: `themeCss()` contains `--primary-700:#223540`,
      `--accent-700:#806e89`, `--callout-400:#e8cb91`, `--paper:#ffffff`;
      `utilities.css` contains all five rules for every token in `paletteTokens`
      and no class for unknown tokens.
- [ ] Run, expect FAIL.
- [ ] Implement; `tokens.css` keeps `--color-*` as aliases (`brand→primary-700`,
      `focus→accent-400`, `signal→accent-700`, `ink→primary-900`,
      `muted→primary-500`, `surface-muted→primary-50`, `paper→paper`,
      `line→primary-100`); shadow uses `color-mix`. Import utilities last in
      `global.css`.
- [ ] Run tests, PASS. Commit.

### Task 2: Logos and favicon

**Files:** `src/data/theme.ts` (logo),
`src/components/navigation/SiteHeader.astro` (slot sizing), Create
`public/favicon.svg`; Tests `tests/unit/theme.test.ts`,
`tests/unit/brand-assets.test.ts`.

- [ ] Tests: `theme.logo` =
      `{ src: '/brand/eurovis28logo_mini.svg', alt: 'EuroVis 2028 Paris', placeholder: false }`;
      favicon has `viewBox="0 0 64 64"`, `<title>` "EuroVis 2028 Paris", field
      `#223540`, a `data-part="tower"` path filled `#ffffff`, three
      `data-part="star"` filled `#b396be`.
- [ ] FAIL → implement (slot
      `height: 3.25rem; width: auto; aspect-ratio: 293.72 / 205.06`) → PASS.
      Commit.

### Task 3: Migrate components to utilities + literal guard

**Files:** every `.astro` listed by the literal scan; Create
`tests/unit/palette-usage.test.ts`.

- [ ] Test: scan `src/**/*.{astro,css,ts}` (excluding `src/data/theme.ts`) for
      `#[0-9a-f]{3,8}\b`, `rgba?\(`, `hsla?\(`, and `:\s*(white|black)\b`; fail
      with file:line unless the line contains `palette-exempt`. Also: no
      `var(--color-` anywhere in `src`.
- [ ] FAIL → migrate: static `color/background/border-color/fill/stroke`
      declarations become utility classes in markup (deleting the scoped
      declaration); state and pseudo-element rules use `var(--<token>)`. Role
      map per spec (hero `bg-primary-700 text-paper`, eyebrow
      `text-primary-100`, focus ring `accent-700`, on hero `accent-400`;
      template download `bg-callout-400 text-primary-900`; deadlines
      `bg-callout-100 border-callout-700`; reviewer guidelines block on
      `/review` `bg-callout-100 border-callout-700`). Remove aliases from
      `tokens.css`.
- [ ] Run full unit suite, `npm run check`, `npm run build`: PASS. Commit.

### Task 4: Palette docs

**Files:** `AGENTS.md`, `design.md`, `docs/new-year-checklist.md`.

- [ ] Add invariant + tier table + role map + rebrand steps (edit `theme.ts`
      palette, replace `public/brand/*` and `public/favicon.svg`, run tests).
      Commit.

### Task 5: Detach from 2027 site

**Files:** `src/content.config.ts`, `src/content/{calls,tracks}/*.md`,
`DeadlineList.astro`, `DeadlineExplorer.astro`, `pages/tracks/[id].astro`,
`pages/calls/[id].astro`, `pages/submit/important-dates.astro`,
`pages/about/archive.astro`, `src/data/archive.ts`, tests `timeline/tracks`,
Create `tests/unit/standalone.test.ts`; docs `AGENTS.md`, `design.md`,
`docs/content-guide.md`, `docs/new-year-checklist.md`.

- [ ] Test: no file under `src/` contains `eurovis27`; rendered deadline/track
      data have no `provenanceUrl`; reference deadline still renders
      `Planning reference from 2027`.
- [ ] FAIL → remove field from schema/content/components; reword copy;
      `nextAction` hrefs to `/calls/<id>/` → PASS. Run check, unit, build.
      Commit.
