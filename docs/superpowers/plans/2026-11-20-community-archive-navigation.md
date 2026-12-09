# Community, Archive, and Mobile Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an accessible previous-editions map/archive, structured partners
band, community-first footer, and full-screen mobile navigation without changing
the desktop navigation.

**Architecture:** Keep historical and partner content in typed, annually
maintainable sources; put all archive projection/grouping logic in pure
TypeScript and render it through native Astro/SVG. Retain the mobile `<details>`
navigation as the no-JavaScript baseline, then progressively enhance focus,
scroll locking, dismissal, and resize cleanup with the existing header script.

**Tech Stack:** Astro 5, TypeScript, Astro content collections, semantic HTML,
inline SVG, CSS, Vitest, Playwright

**Spec:**
`docs/superpowers/specs/2026-11-20-community-archive-navigation-design.md`

## Global Constraints

- Desktop navigation markup and dropdown behavior remain unchanged.
- Essential navigation, archive records, community links, and partner names work
  without JavaScript.
- No map tiles, geocoding service, runtime dependency, analytics, cookie, or
  external map request.
- Archive contains every edition from 1990 through Stuttgart 2027 and clearly
  identifies archived/missing links.
- Only `published` partner records render in every environment; draft/scheduled
  names never leak.
- Mobile menu and every control fit at 320px with 44px targets and safe-area
  padding.
- Header Template action remains available; footer Template ZIP link is removed.
- All internal links use `pathFor`, public assets use `assetPath`, and both
  root/subpath deployment remain valid.

## Review Focus

- Opening/closing/resizing the mobile menu repeatedly must never leave body
  scroll locked, focus hidden, or two keyboard loops active.
- No-JavaScript open navigation must remove visually obscured page content from
  keyboard focus while keeping every destination usable.
- Repeated cities, spelling variants, virtual editions, missing sites, and
  archived sites must remain truthful in both map labels and archive rows.
- Partner records with missing logo alt/dimensions, scheduled metadata, or draft
  state must fail validation or stay private as appropriate.
- Map links, logo assets, archive fragments, and Template download must resolve
  under both `/` and a repository subpath.

---

### Task 1: Archive data and projection model

**Files:**

- Create: `src/data/archive.ts`
- Create: `src/lib/archive.ts`
- Create: `tests/unit/archive.test.ts`

**Interfaces:**

- Produces: `ConferenceEdition`, `conferenceEditions`,
  `projectArchivePoint(latitude, longitude)`, `groupEditionHosts(editions)`, and
  `groupEditionsByDecade(editions)`.
- Consumes: no DOM, Astro, or external APIs.

- [ ] **Step 1: Write failing archive-model tests**

Assert a literal 38-record 1990–2027 sequence, unique descending years, bounded
coordinates/URLs, normalized repeat-host grouping (including Norrköping), stable
newest-edition marker targets, projection output within the SVG viewBox, and
decade grouping.

- [ ] **Step 2: Run the scoped test and verify RED**

Run: `npm run test:unit -- tests/unit/archive.test.ts`

Expected: FAIL because the archive modules do not exist.

- [ ] **Step 3: Implement the typed archive and pure helpers**

Transcribe the official 1990–2026 archive, add Stuttgart 2027, preserve
historical series labels and the 2020 combined label, annotate archived/missing
URLs, normalize host keys, and use one padded equirectangular transform for all
markers.

- [ ] **Step 4: Verify scoped and full suites**

Run: `npm run test:unit -- tests/unit/archive.test.ts && npm run test:unit`

Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/data/archive.ts src/lib/archive.ts tests/unit/archive.test.ts
git commit -m "feat: add EuroVis edition archive model"
```

### Task 2: Archive map and About route

**Files:**

- Create: `src/components/visualizations/ArchiveMap.astro`
- Create: `src/pages/about/archive.astro`
- Modify: `src/pages/about/index.astro`
- Modify: `src/data/navigation.ts`
- Modify: `tests/e2e/site.spec.ts`

**Interfaces:**

- Consumes: Task 1 `conferenceEditions`, projected host groups, decade groups,
  `pathFor`.
- Produces: `/about/archive/`, stable `edition-YYYY` targets, and an About
  navigation entry.

- [ ] **Step 1: Add failing browser assertions**

Assert the About page links to Previous editions; the archive exposes 38 edition
rows; repeat-host map links have unique accessible names listing years; keyboard
activation targets the newest edition row; archived links are visibly labelled;
and the route has no horizontal overflow at 320px.

- [ ] **Step 2: Run the archive browser test and verify RED**

Run: `npm run test:e2e -- --grep "previous editions"`

Expected: FAIL because the route is absent. If local port binding is forbidden,
record it and retain the test for CI.

- [ ] **Step 3: Build the responsive map and chronological route**

Render a labelled schematic SVG with an original simplified Europe path,
graticule, single/repeat marker legend, 44px marker hit areas, and no continuous
motion. Render the authoritative archive below by decade with
external/archived/missing-site states and stable anchors.

- [ ] **Step 4: Connect About navigation**

Add Previous editions to `navigation.ts` and the About section index using
`pathFor` at render boundaries.

- [ ] **Step 5: Run available verification**

Run: `npm run check`, `npm run test:unit`, and the scoped browser test.

Expected: static/type/unit checks pass; browser limitation is reported exactly
if present.

- [ ] **Step 6: Commit**

```bash
git add src/components/visualizations/ArchiveMap.astro src/pages/about src/data/navigation.ts tests/e2e/site.spec.ts
git commit -m "feat: visualize previous EuroVis editions"
```

### Task 3: Structured partners and homepage band

**Files:**

- Modify: `src/content.config.ts`
- Create: `src/content/partners/example-partner.md`
- Create: `src/lib/partners.ts`
- Create: `src/components/content/PartnersBand.astro`
- Modify: `src/pages/index.astro`
- Create: `public/assets/images/partners/README.md`
- Create: `tests/unit/partners.test.ts`
- Modify: `tests/e2e/site.spec.ts`

**Interfaces:**

- Produces: `partners` content collection, `PublishedPartner`,
  `publishedPartners(entries)`, and homepage Partners & Sponsors region.
- Consumes: `assetPath` for logo paths; exact collection state values
  `draft | scheduled | published`.

- [ ] **Step 1: Write failing partner behavior tests**

Test that only published records are returned regardless of environment,
tier/order sorting is deterministic, logo records require alt text and positive
dimensions, and no-record input produces the pending view model.

- [ ] **Step 2: Run the scoped test and verify RED**

Run: `npm run test:unit -- tests/unit/partners.test.ts`

Expected: FAIL because the partner module does not exist.

- [ ] **Step 3: Implement partner schema and filtering**

Add Markdown frontmatter for name, tier, website, optional
logo/alt/width/height, state, order, and scheduled expected/nextAction coupling.
Add a draft example and filter explicitly to `published` before rendering.

- [ ] **Step 4: Render the homepage band and guidance**

Place the band after the main home content; group published marks by tier with
lazy image loading and text fallback, or render the exact honest pending state
when empty. Add asset/rights guidance.

- [ ] **Step 5: Add browser coverage and verify**

Assert the default build shows the pending state and never shows the draft
example. Keep a component-level populated fixture assertion for tier/name/logo
behavior. Run scoped/full unit tests, content validation, type check, and
relevant browser test.

- [ ] **Step 6: Commit**

```bash
git add src/content.config.ts src/content/partners src/lib/partners.ts src/components/content/PartnersBand.astro src/pages/index.astro public/assets/images/partners tests
git commit -m "feat: add maintainable partner showcase"
```

### Task 4: Community footer and full-screen mobile menu

**Files:**

- Modify: `src/components/navigation/SiteFooter.astro`
- Modify: `src/components/navigation/SiteHeader.astro`
- Modify: `src/layouts/BaseLayout.astro`
- Modify: `tests/e2e/site.spec.ts`

**Interfaces:**

- Consumes: existing `navigation`, `pathFor`, persistent `.template-download`,
  and native `.mobile-nav` details.
- Produces: footer Community standards block and one full-screen mobile menu
  lifecycle.

- [ ] **Step 1: Add failing footer/mobile browser assertions**

Assert the footer prominently exposes Reviewer Guidelines and Code of Conduct
with descriptions and has no ZIP link. At 320px assert the menu covers the
viewport, Template remains visible, Menu becomes Close, focus enters/stays
within available sheet controls, destination/Escape close and restore correctly,
repeated open/resize leaves no body lock, and JavaScript-disabled navigation
remains complete.

- [ ] **Step 2: Run scoped browser tests and verify RED**

Run: `npm run test:e2e -- --grep "community footer|full-screen mobile"`

Expected: FAIL on the current compact dropdown/footer, or record the local port
restriction.

- [ ] **Step 3: Replace footer utility links with Community standards**

Use two emphasized, descriptive policy links plus quiet Contact; remove the
footer ZIP link and preserve the chicken trigger/no-tracking note.

- [ ] **Step 4: Implement the native full-screen mobile sheet**

Style the opened details as a fixed safe-area-aware viewport sheet. Keep
Template outside and visible; use `:has()` to hide obscured main/footer for the
no-JavaScript case. Enhance the existing script with one focus loop, scroll-lock
ownership, Menu/Close labelling, link/Escape dismissal, focus restoration, and
desktop-resize cleanup.

- [ ] **Step 5: Verify desktop preservation and mobile behavior**

Run type/unit tests plus scoped browser tests in both configured projects.
Confirm desktop dropdown selectors and behavior remain unchanged.

- [ ] **Step 6: Commit**

```bash
git add src/components/navigation src/layouts/BaseLayout.astro tests/e2e/site.spec.ts
git commit -m "feat: strengthen community and mobile navigation"
```

### Task 5: Template handoff and production verification

**Files:**

- Modify: `template-files.json`
- Modify: `README.md`
- Modify: `docs/content-guide.md`
- Modify: `docs/new-year-checklist.md`

**Interfaces:**

- Consumes: every path created by Tasks 1–4.
- Produces: downloadable ZIP with archive/partner/menu implementation, tests,
  spec, plan, and annual maintenance instructions.

- [ ] **Step 1: Extend the explicit archive manifest**

Add every new source, content example, asset guide, test, this spec, and this
plan; verify no directory shorthand or generated binary is added.

- [ ] **Step 2: Document annual update workflows**

Describe adding the completed year to `archive.ts`, maintaining durable
links/coordinates, adding partner Markdown/logo rights, and reviewing mobile
navigation/policy links.

- [ ] **Step 3: Run final verification**

Run content validation, type check, all unit tests, template packaging and
`unzip -t`, then root and `/eurovis-test/` production builds with generated-link
checks. Inspect the ZIP for every new path and confirm the footer ZIP link is
absent while header/utility downloads remain.

- [ ] **Step 4: Run browser suite where available**

Run `npm run test:e2e`; if `listen EPERM` persists, retain active CI coverage
and report browser geometry/focus as locally unverified.

- [ ] **Step 5: Commit**

```bash
git add template-files.json README.md docs
git commit -m "docs: hand off archive and partner maintenance"
```
