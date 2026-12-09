# Compact EuroVis Conference Portal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the current site as a compact EuroVis 2028 Paris conference
portal with a replaceable logo slot, honest 2027 planning references, public
assets, and a downloadable source-template ZIP.

**Architecture:** Keep the existing static Astro content architecture and
reshape its configuration, masthead, page layouts, and CSS. Conference facts
remain in typed configuration; Markdown remains the editorial interface; a
dependency-free Node script packages a manifest-controlled deterministic ZIP
into the public asset tree before every build.

**Tech Stack:** Astro 5, TypeScript, Markdown content collections, CSS, Vitest,
Playwright/Axe, Node 24 standard library, GitHub Actions/Pages

**Spec:**
`docs/superpowers/specs/2026-11-20-compact-conference-portal-design.md`

## Global Constraints

- The public identity is “EuroVis 2028,” in Paris, France, timezone
  `Europe/Paris`; unknown dates render “Dates to be announced.”
- The logo asset reads only “EuroVis”; the year and city remain live text, and
  the fixed logo slot has an accessible placeholder state.
- No 2027 date may appear as a current 2028 deadline; retained dates use
  `status: reference` and `referenceYear: 2027`.
- The interface is compact and editorial: no full-viewport product hero,
  repeated card wall, gradients, floating blobs, or Paris landmark clip-art.
- The visual field may evoke plots, contours, and the Seine but must be
  decorative and hidden from assistive technology.
- Essential conference facts, exact dates, navigation, and download access
  render without JavaScript.
- All local URLs, including the ZIP, must work at `/` and a GitHub Pages
  repository base.
- The ZIP excludes dependencies, build output, repository metadata, environment
  files, test artifacts, `.superpowers`, and itself.
- Preserve keyboard access, visible focus, 320px responsiveness, reduced motion,
  scheduled/empty states, 404 guidance, and the chicken shortcut.

## Review Focus

- Missing conference dates: every consumer shows the fallback and never
  constructs “undefined–undefined” (Task 1 tests).
- Historical deadlines: homepage, availability, and “next” queries ignore
  reference dates while the timeline labels them as 2027 planning references
  (Task 1 tests).
- Missing or failed annual logo: the reserved slot stays stable and exposes
  intentional placeholder text, never a broken image (Task 2 unit and browser
  tests).
- Archive safety: traversal, symlinks, generated ZIPs, dependencies, and
  unlisted files cannot enter the template archive (Task 5 tests).
- Repository subpath: masthead links, assets, download URL, fragments,
  canonicals, and 404 destinations retain exactly one base prefix (Task 6 build
  checks).

---

### Task 1: Migrate yearly facts and content safely to EuroVis 2028

**Files:**

- Modify: `src/data/conference.ts`
- Modify: `src/lib/dates.ts`
- Modify: `src/lib/queries.ts`
- Modify: `src/content/calls/full-papers.md`
- Modify: `src/content/calls/short-papers.md`
- Modify: `src/content/calls/stars.md`
- Modify: `src/content/calls/posters.md`
- Modify: `src/content/news/welcome.md`
- Modify: `src/content/pages/registration.md`
- Modify: `src/content/pages/venue.md`
- Modify: `src/content/program/sessions/opening.md`
- Modify: `src/content/program/sessions/research-session.md`
- Modify: `tests/unit/dates.test.ts`
- Modify: `tests/unit/queries.test.ts`
- Test: `tests/unit/year-migration.test.ts`

**Interfaces:**

- Produces: `ConferenceConfig.startDate?: string`, `endDate?: string`,
  `dateFallback: string`, `timezone: 'Europe/Paris'`, and
  `conferenceDateLabel(config: ConferenceDateInput): string`.
- Produces: `upcomingDeadlines()` returns only `status === 'published'`
  milestones by default; a separate `includeReferences` option is explicit.
- Consumes: the existing content-state and exact AoE deadline schemas.

- [ ] **Step 1: Write failing date and deadline-selection tests**

Add assertions that
`conferenceDateLabel({ dateFallback: 'Dates to be announced' })` returns the
fallback, a complete start/end pair returns a formatted range, an incomplete
pair returns the fallback, and `upcomingDeadlines()` excludes a future
`reference` milestone unless `{ includeReferences: true }` is passed.

- [ ] **Step 2: Run the scoped tests and verify the new assertions fail**

Run: `npm run test:unit -- tests/unit/dates.test.ts tests/unit/queries.test.ts`

Expected: FAIL because optional-date formatting and reference filtering do not
exist.

- [ ] **Step 3: Implement the yearly configuration and query interfaces**

Set name/year/city/country/venue/timezone to EuroVis 2028, Paris, France,
provisional venue “Paris, France,” and `Europe/Paris`; leave start/end unset and
set `dateFallback` exactly to “Dates to be announced.” Implement
`conferenceDateLabel()` and the explicit reference-query option.

- [ ] **Step 4: Write and run a migration contract test**

In `tests/unit/year-migration.test.ts`, read all call Markdown and assert each
call is `scheduled`, every retained deadline has `status: reference` and
`referenceYear: 2027`, no 2027 session is published, and no page/news file
contains `EuroVis 2027` or `Stuttgart`.

Run: `npm run test:unit -- tests/unit/year-migration.test.ts`

Expected: FAIL against the current Markdown.

- [ ] **Step 5: Migrate the Markdown without inventing 2028 facts**

Make every call scheduled with meaningful `expected` and `nextAction`, remove
live submission URLs, convert retained milestones to 2027 planning references,
make venue and registration scheduled rather than confirmed, update
welcome/venue/registration copy for Paris and unknown specifics, and make
existing 2027 sessions draft-only fixtures.

- [ ] **Step 6: Verify content and unit tests**

Run:
`npm run validate:content && npm run test:unit -- tests/unit/dates.test.ts tests/unit/queries.test.ts tests/unit/year-migration.test.ts`

Expected: PASS with no content-schema errors.

- [ ] **Step 7: Commit**

```bash
git add src/data/conference.ts src/lib/dates.ts src/lib/queries.ts src/content tests/unit
git commit -m "feat: migrate template identity to EuroVis 2028 Paris"
```

### Task 2: Build the compact conference masthead and logo contract

**Files:**

- Modify: `src/data/theme.ts`
- Modify: `public/brand/logo.svg`
- Modify: `src/components/navigation/SiteHeader.astro`
- Modify: `src/components/navigation/SiteFooter.astro`
- Modify: `src/layouts/BaseLayout.astro`
- Modify: `src/styles/tokens.css`
- Modify: `src/styles/global.css`
- Modify: `tests/unit/theme.test.ts`
- Modify: `tests/e2e/site.spec.ts`

**Interfaces:**

- Consumes: Task 1 `conferenceDateLabel()` and EuroVis 2028 configuration.
- Produces:
  `ThemeConfig.logo: { src?: string; alt: string; placeholder: boolean }`,
  `resolveLogoView(logo): { kind: 'image'; src: string; alt: string } | { kind: 'placeholder'; label: string }`,
  semantic color/type tokens, and a base-safe masthead logo slot.

- [ ] **Step 1: Add failing theme tests for the logo and Paris palette**

Assert the configured logo alt is `EuroVis`, `placeholder` is `false`, the SVG
source is `/brand/logo.svg`, missing/placeholder sources resolve to the labelled
placeholder view, and `themeCss()` exposes research blue `#123F66`, signal
orange `#E56B2F`, plot cyan `#58B8C7`, graphite `#202A32`, paper `#FFFFFF`, and
mist `#EEF3F5` through semantic variables.

- [ ] **Step 2: Run the theme test and verify it fails**

Run: `npm run test:unit -- tests/unit/theme.test.ts`

Expected: FAIL against the current flat logo field and palette.

- [ ] **Step 3: Implement theme tokens and the clean SVG wordmark**

Change the logo configuration to the object interface, update the SVG so its
visible text/path reads only “EuroVis” with an accurate viewBox, and define the
approved system sans/serif stacks and color tokens without external font
downloads.

- [ ] **Step 4: Replace the sticky product header with the compact masthead**

Render a stable logo slot beside live `EuroVis 2028` and `Paris, France` text.
If `src` is absent or `placeholder` is true, render an outlined, labelled
“Conference logo” placeholder without an `<img>`. Keep one compact task
navigation row on desktop and one disclosure on mobile; preserve Escape behavior
and focus visibility.

- [ ] **Step 5: Restyle the footer without changing chicken behavior**

Use the new compact grid and palette, retain the plot-mark trigger, typed
`chicken` shortcut, dismissal, focus restoration, and reduced-motion mode.

- [ ] **Step 6: Add a browser test for logo failure and mobile navigation**

Assert the configured EuroVis image occupies the stable logo slot at 320px, open
the mobile navigation by keyboard, and verify the conference name and city
remain visible. The unit test covers the absent-source placeholder branch
without requiring a second build fixture.

- [ ] **Step 7: Run scoped verification**

Run: `npm run test:unit -- tests/unit/theme.test.ts && npm run check`

Expected: PASS after dependencies are installed; no Astro or TypeScript
diagnostics.

- [ ] **Step 8: Commit**

```bash
git add public/brand/logo.svg src/data/theme.ts src/components/navigation src/layouts/BaseLayout.astro src/styles tests
git commit -m "feat: add compact EuroVis masthead and logo slot"
```

### Task 3: Redesign the homepage as an academic information portal

**Files:**

- Create: `src/components/visualizations/ParisVisualField.astro`
- Create: `src/components/content/ConferenceUtilityRail.astro`
- Modify: `src/pages/index.astro`
- Modify: `src/styles/global.css`
- Modify: `tests/e2e/site.spec.ts`

**Interfaces:**

- Consumes: Task 1 date label and published-only deadline query; Task 2
  masthead/tokens; Task 5 will provide the final ZIP URL at
  `/assets/downloads/eurovis-template.zip`.
- Produces: decorative `ParisVisualField`, factual `ConferenceUtilityRail`, and
  compact homepage section contracts reused only where semantically appropriate.

- [ ] **Step 1: Add failing homepage browser assertions**

Assert the first viewport exposes `EuroVis 2028`, `Paris, France`,
`Dates to be announced`, a current-status/next-information region, and the
Important dates heading; assert no homepage heading exceeds the agreed compact
CSS clamp and no horizontal overflow occurs at 320px.

- [ ] **Step 2: Run the homepage E2E spec and verify it fails**

Run: `npm run test:e2e -- --grep "compact homepage"`

Expected: FAIL because the current page still uses the product-style hero.

- [ ] **Step 3: Implement the Paris visual field**

Create a bounded, `aria-hidden="true"` SVG/CSS composition using axes, plot
marks, contours, and one Seine-like crossing line. Do not add landmark imagery,
gradients, factual labels, or non-user-triggered motion.

- [ ] **Step 4: Implement the utility rail**

Render date fallback, city, current content status, next published deadline only
when one exists, links to Important dates and News, and the base-safe template
download link supplied by Task 5.

- [ ] **Step 5: Recompose the homepage**

Replace the oversized slogan and CTA stack with the compact masthead panel,
factual welcome, utility rail, Important dates list, current announcements, and
a plain calls/participation list. Use rules and whitespace rather than repeated
cards or shadows.

- [ ] **Step 6: Verify responsive and no-JavaScript content**

Run the homepage E2E test in desktop/mobile projects and add a
JavaScript-disabled assertion that conference facts, Important dates, and
primary links remain present.

- [ ] **Step 7: Commit**

```bash
git add src/components/visualizations/ParisVisualField.astro src/components/content/ConferenceUtilityRail.astro src/pages/index.astro src/styles/global.css tests/e2e/site.spec.ts
git commit -m "feat: redesign homepage as compact conference portal"
```

### Task 4: Carry the editorial system through every route

**Files:**

- Modify: `src/layouts/ContentLayout.astro`
- Modify: `src/components/content/SectionIndex.astro`
- Modify: `src/components/content/DeadlineList.astro`
- Modify: `src/components/states/ContentStateNotice.astro`
- Modify: `src/components/states/EmptyState.astro`
- Modify: `src/components/visualizations/DeadlineExplorer.astro`
- Modify: `src/components/program/ProgramOverview.astro`
- Modify: `src/pages/calls/index.astro`
- Modify: `src/pages/program/index.astro`
- Modify: `src/pages/404.astro`
- Modify: route-level styles under `src/pages/**/*.astro`
- Modify: `tests/e2e/site.spec.ts`

**Interfaces:**

- Consumes: Tasks 1–3 configuration, reference filtering, tokens, masthead, and
  compact grid.
- Produces: one consistent editorial page-header, content/rail grid, compact
  data table/list, timeline, program, state, and error-page language.

- [ ] **Step 1: Add failing cross-route browser assertions**

Cover a call, author guidelines, timeline, program empty state, and 404 at
desktop and 320px. Assert one visible H1, no horizontal page overflow,
meaningful scheduled/reference labels, keyboard-reachable links, and no repeated
product-style primary-button clusters.

- [ ] **Step 2: Run the scoped E2E tests and verify failure**

Run: `npm run test:e2e -- --grep "editorial routes"`

Expected: FAIL against current route-specific oversized headers and card
treatments.

- [ ] **Step 3: Implement the shared editorial layouts and states**

Use a modest title scale, reading-width body, optional utility rail, visible
section rules, compact scheduled/empty notices, and sentence-case labels. Keep
expected period and next action in every scheduled notice.

- [ ] **Step 4: Restyle comparison, timeline, and program data views**

Preserve exact accessible text and filtering. Replace shadows/card styling with
plot/table rules, ensure reference milestones say “Planning reference from
2027,” and ensure program emptiness says dates/program are not announced rather
than implying a 2027 schedule.

- [ ] **Step 5: Restyle the 404 around the visual-field language**

Keep the factual explanation and useful destinations; use a compact lost-point
plot without marketing copy or animation.

- [ ] **Step 6: Run route verification**

Run: `npm run check && npm run test:e2e -- --grep "editorial routes"`

Expected: PASS after a network-enabled install and browser setup.

- [ ] **Step 7: Commit**

```bash
git add src/layouts src/components src/pages tests/e2e/site.spec.ts
git commit -m "feat: apply compact editorial system across routes"
```

### Task 5: Add public asset structure and deterministic template ZIP

**Files:**

- Create: `public/assets/images/README.md`
- Create: `public/assets/documents/README.md`
- Create: `public/assets/downloads/README.md`
- Create: `template-files.json`
- Create: `scripts/template-archive.mjs`
- Create: `scripts/package-template.mjs`
- Create: `tests/unit/template-archive.test.ts`
- Modify: `package.json`
- Modify: `.gitignore`
- Modify: `src/components/content/ConferenceUtilityRail.astro`
- Modify: `src/components/navigation/SiteFooter.astro`
- Modify: `README.md`
- Modify: `docs/content-guide.md`

**Interfaces:**

- Produces:
  `collectArchiveEntries(root: string, manifest: ArchiveManifest): Promise<ArchiveEntry[]>`
  and
  `createDeterministicZip(entries: ArchiveEntry[], outputPath: string): Promise<void>`
  in `scripts/template-archive.mjs`.
- Produces: `npm run package:template`; `prebuild` invokes it and writes
  `public/assets/downloads/eurovis-template.zip`.
- Consumes: Task 3 utility-rail download placement and the existing
  `assetPath()` base-safe helper.

- [ ] **Step 1: Write failing archive safety tests**

Using a temporary fixture tree, assert manifest order does not affect output
bytes; files appear under `eurovis-template/`; required files `README.md`,
`package.json`, `AGENTS.md`, and `src/content.config.ts` are included; forbidden
paths, symlinks, traversal entries, environment files, and an existing download
ZIP are rejected or excluded.

- [ ] **Step 2: Run the archive test and verify it fails**

Run: `npm run test:unit -- tests/unit/template-archive.test.ts`

Expected: FAIL because the archive module does not exist.

- [ ] **Step 3: Implement manifest collection and dependency-free ZIP output**

Use sorted normalized POSIX paths, reject paths outside the repository and
symbolic links, store file entries with a fixed ZIP timestamp, compute CRC-32 in
the module, and write valid local headers, central-directory records, and end
record using Node 24 standard-library buffers only.

- [ ] **Step 4: Add the manifest and build lifecycle**

Define explicit included roots/files in `template-files.json`, add
`package:template` and `prebuild`, ignore only the generated
`public/assets/downloads/eurovis-template.zip`, and ensure the packaging script
creates its output directory.

- [ ] **Step 5: Add public asset documentation and download links**

Document what belongs in images/documents/downloads, render **Download website
template (.zip)** with `download` in the utility rail and footer, and explain
normal-build regeneration in README/content guidance.

- [ ] **Step 6: Verify the ZIP**

Run:
`npm run package:template && unzip -t public/assets/downloads/eurovis-template.zip && unzip -Z1 public/assets/downloads/eurovis-template.zip`

Expected: archive test reports no errors; every entry starts
`eurovis-template/`; forbidden directories and the generated ZIP are absent.

- [ ] **Step 7: Run unit and production build checks**

Run:
`npm run test:unit -- tests/unit/template-archive.test.ts && SITE_URL=https://example.github.io BASE_PATH=/eurovis-test/ npm run build && node scripts/check-generated-links.mjs dist /eurovis-test/`

Expected: PASS and `dist/assets/downloads/eurovis-template.zip` exists.

- [ ] **Step 8: Commit**

```bash
git add public/assets template-files.json scripts package.json .gitignore src/components README.md docs tests/unit/template-archive.test.ts
git commit -m "feat: publish downloadable EuroVis template archive"
```

### Task 6: Complete CI, documentation, and visual verification

**Files:**

- Modify: `.github/workflows/ci.yml`
- Modify: `.github/workflows/deploy.yml`
- Modify: `scripts/check-generated-links.mjs`
- Modify: `tests/e2e/site.spec.ts`
- Modify: `README.md`
- Modify: `docs/deployment.md`
- Modify: `docs/new-year-checklist.md`
- Modify: `design.md`
- Modify: `AGENTS.md`

**Interfaces:**

- Consumes: every prior task and the generated ZIP.
- Produces: root/subpath CI coverage, production-preview E2E coverage, archive
  validation, and yearly handoff documentation.

- [ ] **Step 1: Extend generated-link and E2E checks**

Require the ZIP path to resolve as a generated asset; test the `download`
attribute and successful response; test desktop and 320px navigation,
JavaScript-disabled facts, keyboard controls, reduced motion, direct 404,
chicken dismissal, and serious Axe violations against the production preview.

- [ ] **Step 2: Run new checks against an intentionally missing ZIP and verify
      failure**

Run after temporarily withholding packaging in the test fixture:
`node scripts/check-generated-links.mjs dist /eurovis-test/`

Expected: FAIL naming `/eurovis-test/assets/downloads/eurovis-template.zip`.

- [ ] **Step 3: Update CI and deployment validation**

Build both root and `/eurovis-test/`, validate generated links and ZIP contents,
then run Playwright against the production preview. Preserve the documented
temporary `npm install` fallback until a network-enabled maintainer commits
`package-lock.json`; do not claim reproducible installs before then.

- [ ] **Step 4: Update yearly-maintenance documentation**

Document optional dates, Paris/host-city fields, replacing the logo slot,
changing the visual field without factual claims, publishing real deadlines,
public asset locations, ZIP regeneration, and the rule that historical dates
stay references.

- [ ] **Step 5: Run full verification**

Run:

```bash
npm run format:check
npm run lint
npm run check
npm run validate:content
npm run test:unit
SITE_URL=https://eurovis.example BASE_PATH=/ npm run build
node scripts/check-generated-links.mjs dist /
SITE_URL=https://example.github.io BASE_PATH=/eurovis-test/ npm run build
node scripts/check-generated-links.mjs dist /eurovis-test/
PLAYWRIGHT_BASE_URL=http://127.0.0.1:4321/eurovis-test/ BASE_PATH=/eurovis-test/ npm run test:e2e
```

Expected: every available command passes. If registry/browser sandbox
restrictions prevent a command, record the exact external prerequisite and do
not describe it as passed.

- [ ] **Step 6: Perform visual QA**

Inspect homepage, call, guidelines, important dates, program empty state, and
404 at 320px, tablet, and wide desktop. Verify the first screen is factual and
compact, the logo slot is stable, the Paris motif is subtle, and no route
regresses into product-page composition.

- [ ] **Step 7: Commit**

```bash
git add .github scripts tests README.md docs design.md AGENTS.md
git commit -m "chore: verify and document compact EuroVis portal"
```
