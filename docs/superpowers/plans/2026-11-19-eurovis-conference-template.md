# EuroVis Conference Template Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a reusable, content-first Astro conference template whose yearly
identity and structured Markdown content can be maintained by volunteers and
deployed safely to GitHub Pages.

**Architecture:** Astro statically renders validated Markdown collections into
audience-oriented pages. Pure TypeScript helpers normalize content state,
deployment paths, dates, and visualization geometry; progressively enhanced
Astro components render deadline, track, and program overviews while preserving
exact HTML alternatives. A protected GitHub Actions pipeline validates and
deploys the same production artifact to a repository URL or custom domain.

**Tech Stack:** Node 24, npm, Astro, strict TypeScript, Astro content
collections, Markdown, CSS custom properties, Vitest, Playwright, axe-core,
ESLint, Prettier, markdownlint-cli2, GitHub Actions, GitHub Pages.

**Spec:** `design.md`

## Global Constraints

- Ordinary conference facts and prose live in structured `.md` content files; UI
  components must not duplicate them.
- `calls/*.md` is the single source of truth for deadline milestones used by
  calls, lists, and visualizations.
- Content files use Markdown rather than MDX and cannot import executable UI
  code.
- Production builds exclude `draft` entries; `scheduled` entries always show an
  expectation and useful next action.
- Published deadlines require provenance; reference deadlines require provenance
  and `referenceYear`.
- The complete essential content and an exact visualization alternative must be
  present in initial HTML and usable without JavaScript.
- Every internal URL must work both under `/<repository>/` and at a
  custom-domain root.
- Components use semantic theme roles; raw yearly brand values and logo paths
  live only in `src/data/theme.ts` and `public/brand/`.
- Target WCAG 2.2 AA, 320 CSS pixels, keyboard use, 200% zoom, visible focus,
  and reduced-motion support.
- No analytics, cookies, trackers, third-party fonts, live CMS, database, or
  production application server.
- Node 24 and npm are the supported development and CI environment; exact
  dependency versions are committed in `package-lock.json`.
- `dist/` is generated, never committed, and is the only GitHub Pages deployment
  artifact.
- The software is GPL-3.0-or-later; third-party fonts, logos, photographs,
  documents, and templates retain separate licenses and attribution.

## Review Focus

- A production build containing a draft guideline or track must fail the
  schema/query/route tests rather than quietly publish it (Tasks 3 and 5).
- A reference deadline without `referenceYear` or any deadline without a valid
  AoE-aware timestamp/provenance URL must fail content validation with the
  source filename (Task 3).
- A scheduled page missing either `expected` or `nextAction` must fail schema
  validation instead of rendering an empty page (Task 3).
- Internal links, the 404 page, canonical URLs, and assets must resolve under
  both `/eurovis-test/` and `/` base configurations (Tasks 2 and 10).
- Timeline, track, and program visualizations must retain exact,
  keyboard-readable HTML alternatives when scripts fail or JavaScript is
  disabled (Tasks 6–8).

---

### Task 1: Project foundation and deterministic toolchain

**Files:**

- Create: `package.json`
- Create: `package-lock.json`
- Create: `.nvmrc`
- Create: `.gitignore`
- Create: `.editorconfig`
- Create: `.prettierignore`
- Create: `.prettierrc.mjs`
- Create: `eslint.config.js`
- Create: `.markdownlint-cli2.mjs`
- Create: `astro.config.mjs`
- Create: `tsconfig.json`
- Create: `vitest.config.ts`
- Create: `playwright.config.ts`
- Create: `src/env.d.ts`
- Create: `src/pages/index.astro`
- Create: `tests/unit/foundation.test.ts`

**Interfaces:**

- Produces: npm scripts `dev`, `check`, `test`, `test:unit`, `build`, `preview`,
  `test:e2e`, `lint`, `format`, and `format:check`.
- Produces: `astro.config.mjs` reading `SITE_URL` and `BASE_PATH`, with static
  output and trailing slashes.
- Produces: a minimal `/` page only to make the toolchain testable; Task 5
  replaces its body.

- [ ] **Step 1: Create the Node/npm manifest and install the toolchain**

Create `package.json` with `private: true`, `type: "module"`,
`engines.node: ">=24 <25"`, license `GPL-3.0-or-later`, and the scripts listed
above. Install current stable compatible releases of `astro`, `typescript`,
`@astrojs/check`, `vitest`, `@playwright/test`, `@axe-core/playwright`,
`eslint`, `eslint-plugin-astro`, `typescript-eslint`, `prettier`,
`prettier-plugin-astro`, and `markdownlint-cli2`; commit the generated lockfile.

- [ ] **Step 2: Write the failing foundation test**

In `tests/unit/foundation.test.ts`, assert that `package.json` is private,
declares Node 24, exposes every required script, and uses `GPL-3.0-or-later`.

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm run test:unit -- tests/unit/foundation.test.ts`  
Expected: FAIL because the manifest/configuration is incomplete.

- [ ] **Step 4: Add formatting, lint, Markdown, Astro, Vitest, and Playwright
      configuration**

Configure Astro/TypeScript strict mode, Astro-aware ESLint/Prettier parsing,
Markdown line-length exceptions for links/tables, Vitest
`tests/unit/**/*.test.ts`, and Playwright against
`npm run preview -- --host 127.0.0.1`.

- [ ] **Step 5: Add the minimal page and environment declarations**

Create a semantic page with one `h1` and no client-side framework. Set
`SITE_URL=https://example.invalid` and `BASE_PATH=/` defaults for local builds.

- [ ] **Step 6: Run the foundation checks**

Run:
`npm run test:unit -- tests/unit/foundation.test.ts && npm run check && npm run build`  
Expected:
all exit 0 and `dist/index.html` exists.

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json .nvmrc .gitignore .editorconfig .prettierignore .prettierrc.mjs eslint.config.js .markdownlint-cli2.mjs astro.config.mjs tsconfig.json vitest.config.ts playwright.config.ts src/env.d.ts src/pages/index.astro tests/unit/foundation.test.ts
git commit -m "build: scaffold the Astro conference template"
```

---

### Task 2: Conference configuration, theme tokens, and base-safe paths

**Files:**

- Create: `src/data/conference.ts`
- Create: `src/data/theme.ts`
- Create: `src/data/navigation.ts`
- Create: `src/lib/paths.ts`
- Create: `src/styles/tokens.css`
- Create: `src/styles/global.css`
- Create: `public/brand/logo.svg`
- Create: `public/favicon.svg`
- Test: `tests/unit/paths.test.ts`
- Test: `tests/unit/theme.test.ts`

**Interfaces:**

- Produces: `ConferenceConfig`, `conference`, `ThemeConfig`, `theme`,
  `NavigationGroup`, and `navigation` typed exports.
- Produces: `normalizeBase(base: string) -> string`,
  `pathFor(path: string, base?: string) -> string`, and
  `assetPath(path: string, base?: string) -> string`.
- Produces: semantic CSS variables `--color-brand`, `--color-focus`,
  `--color-signal`, `--color-ink`, `--color-surface-muted`, `--color-paper`,
  font roles, spacing, measure, and layout widths.

- [ ] **Step 1: Write failing path and theme tests**

Assert that `pathFor('/review/', '/eurovis-test/')` returns
`/eurovis-test/review/`, `pathFor('/')` never produces `//`, external/hash/mail
links are unchanged, and every default semantic foreground/background pair meets
WCAG AA contrast. Assert that navigation has the five top-level tasks from the
design.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test:unit -- tests/unit/paths.test.ts tests/unit/theme.test.ts`  
Expected: FAIL with unresolved modules.

- [ ] **Step 3: Implement typed conference, navigation, and theme
      configuration**

Use the neutral starter identity `EuroVis 20XX`, placeholder
dates/location/contact values visibly marked for replacement, and the six
default color values from `design.md`. Keep all logo/font paths in these
configuration modules.

- [ ] **Step 4: Implement path helpers and generated CSS variables**

Path helpers must preserve query strings/fragments and reject accidental
traversal. `tokens.css` provides valid static defaults; the base layout in Task
4 will override them from `theme` so yearly configuration remains authoritative.

- [ ] **Step 5: Add original placeholder brand assets**

Create a simple accessible EuroVis wordmark/plot-mark SVG with no borrowed
official artwork. Include comments/README guidance that yearly organizers must
replace or approve it.

- [ ] **Step 6: Verify both deployment bases**

Run:
`npm run test:unit -- tests/unit/paths.test.ts tests/unit/theme.test.ts && SITE_URL=https://org.github.io BASE_PATH=/eurovis-test/ npm run build && SITE_URL=https://conference.example BASE_PATH=/ npm run build`  
Expected:
all exit 0.

- [ ] **Step 7: Commit**

```bash
git add src/data src/lib/paths.ts src/styles public/brand public/favicon.svg tests/unit/paths.test.ts tests/unit/theme.test.ts
git commit -m "feat: add yearly conference and theme configuration"
```

---

### Task 3: Structured Markdown collections and content contracts

**Files:**

- Create: `src/content.config.ts`
- Create: `src/lib/content-state.ts`
- Create: `src/lib/dates.ts`
- Create: `src/content/tracks/full-papers.md`
- Create: `src/content/calls/full-papers.md`
- Create: `src/content/guidelines/authors.md`
- Create: `src/content/guidelines/reviewers.md`
- Create: `src/content/news/welcome.md`
- Create: `src/content/pages/code-of-conduct.md`
- Create: `src/content/pages/registration.md`
- Create: `src/content/pages/venue.md`
- Create: `src/content/events/workshops/visualization-workshop.md`
- Create: `src/content/events/colocated/community-event.md`
- Create: `src/content/people/example-chair.md`
- Create: `src/content/program/sessions/opening.md`
- Create: `src/content/program/contributions/example-talk.md`
- Create: `tests/fixtures/content/invalid-call.md`
- Create: `tests/fixtures/content/invalid-scheduled-page.md`
- Test: `tests/unit/content-schema.test.ts`
- Test: `tests/unit/content-state.test.ts`
- Test: `tests/unit/dates.test.ts`

**Interfaces:**

- Produces collections `tracks`, `calls`, `guidelines`, `news`, `pages`,
  `events`, `people`, `sessions`, and `contributions`.
- Produces `ContentState = 'draft' | 'scheduled' | 'published'`,
  `isProductionVisible(state) -> boolean`, and
  `assertScheduledMetadata(data) -> void`.
- Produces `parseConferenceDate(value: string) -> Date`,
  `formatConferenceDate(value, locale?) -> string`,
  `isAoE(value: string) -> boolean`, and `sortMilestones(items) -> Deadline[]`.

- [ ] **Step 1: Write failing schema/state/date tests**

Test all five Review Focus content failures: invalid/missing provenance, missing
reference year, non-AoE or invalid timestamps, incomplete scheduled metadata,
and draft exclusion. Assert error messages name the invalid fixture and field.
Test chronological sorting across year boundaries.

- [ ] **Step 2: Run tests to verify they fail**

Run:
`npm run test:unit -- tests/unit/content-schema.test.ts tests/unit/content-state.test.ts tests/unit/dates.test.ts`  
Expected:
FAIL with missing schemas/helpers.

- [ ] **Step 3: Implement collection schemas**

Define shared state, ownership, next-action, provenance, image/attribution,
person reference, and deadline schemas. Encode the exact frontmatter contracts
and guideline requirements from `design.md`; add cross-entry reference
validation in a `validate:content` script where Astro schema validation alone
cannot prove an ID exists.

- [ ] **Step 4: Implement state and date helpers**

Development visibility includes drafts with a banner flag; production visibility
excludes them. Date parsing must preserve AoE offsets rather than reinterpret
deadline strings in the browser's local timezone.

- [ ] **Step 5: Add representative starter Markdown**

Use clearly fictional/template content. Author/reviewer guideline files contain
every required policy heading from the design and use `scheduled` state with
expectation/next action until real chairs approve their text. Calls own their
milestones; no separate deadline data file is created.

- [ ] **Step 6: Validate the content contracts**

Run:
`npm run validate:content && npm run test:unit -- tests/unit/content-schema.test.ts tests/unit/content-state.test.ts tests/unit/dates.test.ts && npm run check`  
Expected:
all exit 0; intentionally invalid fixtures fail only inside their assertions.

- [ ] **Step 7: Commit**

```bash
git add src/content.config.ts src/content src/lib/content-state.ts src/lib/dates.ts tests/fixtures tests/unit/content-schema.test.ts tests/unit/content-state.test.ts tests/unit/dates.test.ts package.json package-lock.json
git commit -m "feat: define structured conference content collections"
```

---

### Task 4: Accessible shell, navigation, content states, and error pages

**Files:**

- Create: `src/layouts/BaseLayout.astro`
- Create: `src/layouts/ContentLayout.astro`
- Create: `src/components/navigation/SiteHeader.astro`
- Create: `src/components/navigation/MobileMenu.astro`
- Create: `src/components/navigation/Breadcrumbs.astro`
- Create: `src/components/navigation/SiteFooter.astro`
- Create: `src/components/content/Prose.astro`
- Create: `src/components/states/ContentStateNotice.astro`
- Create: `src/components/states/LoadingIndicator.astro`
- Create: `src/components/states/EmptyState.astro`
- Create: `src/pages/404.astro`
- Create: `src/scripts/navigation.ts`
- Test: `tests/e2e/shell.spec.ts`

**Interfaces:**

- `BaseLayout` consumes `title`, `description`, optional `image`, and optional
  `contentState`; it produces canonical/social metadata, skip link, header,
  main, and footer.
- `ContentStateNotice` consumes a validated scheduled/draft entry and renders
  status, expectation, summary, and next action.
- `LoadingIndicator` is used only by asynchronous enhancements and exposes a
  labelled `role="status"`; it never hides initial static content.

- [ ] **Step 1: Write failing shell and error-page journeys**

Test skip-link behavior, one `h1`, landmark names, desktop/mobile navigation,
escape/outside-click menu closure, focus return, 44px mobile targets, no
horizontal overflow at 320px, and a 404 with links to Home, Calls, Important
dates, and Program. Run axe against home and 404. Task 5 tests the state
components once real Markdown-driven routes consume them.

- [ ] **Step 2: Run journeys to verify they fail**

Run: `npm run build && npm run test:e2e -- tests/e2e/shell.spec.ts`  
Expected: FAIL because shell routes/components do not exist.

- [ ] **Step 3: Implement layouts and global typography**

Inject CSS variables from `theme`, use a self-host-ready system font fallback
until an approved font is provided, cap prose at 72 characters, and implement
focus/reduced-motion/print styles.

- [ ] **Step 4: Implement navigation and progressive enhancement**

Render all navigation links in HTML. JavaScript only controls the mobile/task
panel states; use buttons with `aria-expanded`/`aria-controls`, focus
containment while open, escape closure, and no hover-only access.

- [ ] **Step 5: Implement content states and the base-safe 404**

Empty states state what is unavailable and offer a next action. The loading
component appears only when enhancement has actually started. Generate every 404
link through `pathFor`.

- [ ] **Step 6: Verify shell behavior**

Run:
`npm run check && npm run build && npm run test:e2e -- tests/e2e/shell.spec.ts`  
Expected:
all tests pass in Chromium; no serious axe violations.

- [ ] **Step 7: Commit**

```bash
git add src/layouts src/components/navigation src/components/content src/components/states src/pages/404.astro src/scripts/navigation.ts src/styles tests/e2e/shell.spec.ts
git commit -m "feat: add accessible navigation and content states"
```

---

### Task 5: Audience-oriented pages and Markdown-driven routes

**Files:**

- Modify: `src/pages/index.astro`
- Create: `src/pages/attend/index.astro`
- Create: `src/pages/submit/index.astro`
- Create: `src/pages/review/index.astro`
- Create: `src/pages/program/index.astro`
- Create: `src/pages/about/index.astro`
- Create: `src/pages/calls/index.astro`
- Create: `src/pages/calls/[id].astro`
- Create: `src/pages/tracks/[id].astro`
- Create: `src/pages/guidelines/[id].astro`
- Create: `src/pages/news/index.astro`
- Create: `src/pages/news/[id].astro`
- Create: `src/pages/events/[type]/[id].astro`
- Create: `src/pages/[page].astro`
- Create: `src/components/content/PageHeader.astro`
- Create: `src/components/content/ContentIndex.astro`
- Create: `src/components/content/DeadlineList.astro`
- Create: `src/components/content/GuidelineChecklist.astro`
- Create: `src/components/content/NextAction.astro`
- Create: `src/lib/queries.ts`
- Test: `tests/unit/queries.test.ts`
- Test: `tests/e2e/content-routes.spec.ts`

**Interfaces:**

- Produces typed query helpers `visibleEntries(collection, environment)`,
  `entryBySlug(collection, slug)`, `callsWithTracks()`,
  `upcomingDeadlines(now)`, and `programByDay()`.
- Dynamic routes consume collection entries and render Markdown bodies without
  content-specific conditionals.
- `DeadlineList` consumes the same deadline records later consumed by Task 6.

- [ ] **Step 1: Write failing query and route tests**

Assert deterministic ordering, reference resolution, draft exclusion in
production, scheduled rendering, and 404 for unknown IDs. E2E journeys start
from Home and reach registration, a call, author guidelines, reviewer
guidelines, venue, program, and news within two purposeful navigation actions.

- [ ] **Step 2: Run tests to verify they fail**

Run:
`npm run test:unit -- tests/unit/queries.test.ts && npm run build && npm run test:e2e -- tests/e2e/content-routes.spec.ts`  
Expected:
FAIL because query helpers/routes are missing.

- [ ] **Step 3: Implement typed collection queries**

Centralize visibility, sorting, ID resolution, and deadline selection. Query
helpers return view-ready records and fail the build on dangling content
references.

- [ ] **Step 4: Implement reusable content/index components and dynamic routes**

Render track/call associations, ownership/review dates, provenance links, exact
deadlines, and scheduled notices. Guideline routes generate a heading table of
contents and required-section checklist from Markdown headings without enabling
raw HTML.

- [ ] **Step 5: Build the five audience landing pages and home page**

Home leads with conference identity and immediate Submit/Attend actions, then
next deadline, publication statuses, visual-overview slots, news, venue, and
events. Avoid repetitive equal-weight cards; use lists, split sections, and
typographic hierarchy that encode information priority.

- [ ] **Step 6: Verify content routes**

Run:
`npm run validate:content && npm run test:unit -- tests/unit/queries.test.ts && npm run build && npm run test:e2e -- tests/e2e/content-routes.spec.ts`  
Expected:
all pass and generated HTML contains the Markdown body without JavaScript.

- [ ] **Step 7: Commit**

```bash
git add src/pages src/components/content src/lib/queries.ts tests/unit/queries.test.ts tests/e2e/content-routes.spec.ts
git commit -m "feat: render audience routes from Markdown content"
```

---

### Task 6: Deadline explorer visualization

**Files:**

- Create: `src/lib/visualizations/timeline.ts`
- Create: `src/components/visualizations/DeadlineExplorer.astro`
- Create: `src/components/visualizations/TimelinePlot.astro`
- Create: `src/components/visualizations/TimelineFilters.astro`
- Create: `src/scripts/deadline-explorer.ts`
- Create: `src/pages/submit/important-dates.astro`
- Test: `tests/unit/timeline.test.ts`
- Test: `tests/e2e/deadline-explorer.spec.ts`

**Interfaces:**

- Produces `TimelineDomain`, `TimelineLane`, and `TimelineMark` types.
- Produces `buildTimeline(calls, now) -> { domain, lanes, marks }`,
  `positionFor(date, domain) -> number`, and
  `filterTimeline(model, filters) -> model`.
- `DeadlineExplorer` consumes validated calls only; it never parses a second
  timeline data file.

- [ ] **Step 1: Write failing timeline geometry tests**

Assert stable lane order by next submission milestone, positions clamped to
`[0, 100]`, distinct published/reference metadata, same-day milestone handling,
empty filters, past-date flags, and exact AoE labels.

- [ ] **Step 2: Run unit tests to verify they fail**

Run: `npm run test:unit -- tests/unit/timeline.test.ts`  
Expected: FAIL with missing timeline module.

- [ ] **Step 3: Implement pure timeline geometry**

Derive one shared domain from visible milestones, return semantic mark metadata,
and leave pixel/layout decisions to CSS. Do not read the clock internally;
accept `now` for deterministic builds/tests.

- [ ] **Step 4: Render desktop lanes, mobile spines, and exact list**

Use SVG for the shared wide time scale and semantic HTML lists for mobile/exact
lookup. Every mark has track, milestone, full date, status, and provenance
accessible by keyboard; color is not the only channel.

- [ ] **Step 5: Add progressive filter enhancement**

Initial HTML shows every visible deadline. Buttons filter track/kind/status and
synchronize plot/list without removing focus unexpectedly. If the module fails,
the complete list remains visible. Respect reduced motion.

- [ ] **Step 6: Write and pass E2E journeys**

Test keyboard mark selection, filters, reference/published labels, 320px linear
layout, JavaScript-disabled exact content, empty filter result guidance, and
axe.

Run:
`npm run test:unit -- tests/unit/timeline.test.ts && npm run build && npm run test:e2e -- tests/e2e/deadline-explorer.spec.ts`  
Expected:
all pass.

- [ ] **Step 7: Commit**

```bash
git add src/lib/visualizations/timeline.ts src/components/visualizations src/scripts/deadline-explorer.ts src/pages/submit/important-dates.astro tests/unit/timeline.test.ts tests/e2e/deadline-explorer.spec.ts
git commit -m "feat: add the accessible deadline explorer"
```

---

### Task 7: Track landscape visualization

**Files:**

- Create: `src/lib/visualizations/tracks.ts`
- Create: `src/components/visualizations/TrackLandscape.astro`
- Create: `src/scripts/track-landscape.ts`
- Modify: `src/pages/calls/index.astro`
- Test: `tests/unit/tracks.test.ts`
- Test: `tests/e2e/track-landscape.spec.ts`

**Interfaces:**

- Produces `TrackComparison` and
  `buildTrackComparison(tracks, calls) -> TrackComparison[]`.
- `TrackLandscape` compares scope, contribution type, limits, next submission,
  and review model using the track/call collections.

- [ ] **Step 1: Write failing comparison tests**

Assert missing optional limits render `Not specified`, scheduled calls show
their expected publication period, next deadlines derive from calls, and unknown
call references fail validation rather than disappearing.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test:unit -- tests/unit/tracks.test.ts`  
Expected: FAIL with missing comparison module.

- [ ] **Step 3: Implement comparison normalization and visualization**

Render a wide aligned comparison when space permits and a definition-list layout
on small screens. The view may use restrained interval/mark graphics for
submission windows, but exact text remains primary and copyable.

- [ ] **Step 4: Add filters without hiding the fallback**

Support contribution type and publication state filters. Announce result counts
in a polite live region and offer a clear reset for empty results.

- [ ] **Step 5: Verify track choice journeys**

Run keyboard/mobile/JavaScript-disabled/axe tests and assert that each
comparison links to its track and call.

Run:
`npm run test:unit -- tests/unit/tracks.test.ts && npm run build && npm run test:e2e -- tests/e2e/track-landscape.spec.ts`  
Expected:
all pass.

- [ ] **Step 6: Commit**

```bash
git add src/lib/visualizations/tracks.ts src/components/visualizations/TrackLandscape.astro src/scripts/track-landscape.ts src/pages/calls/index.astro tests/unit/tracks.test.ts tests/e2e/track-landscape.spec.ts
git commit -m "feat: add the track landscape overview"
```

---

### Task 8: Program overview and conference schedule states

**Files:**

- Create: `src/lib/visualizations/program.ts`
- Create: `src/components/visualizations/ProgramOverview.astro`
- Create: `src/components/program/SessionList.astro`
- Create: `src/components/program/ProgramStatus.astro`
- Create: `src/scripts/program-overview.ts`
- Modify: `src/pages/program/index.astro`
- Create: `src/pages/program/[day].astro`
- Test: `tests/unit/program.test.ts`
- Test: `tests/e2e/program.spec.ts`

**Interfaces:**

- Produces `ProgramDay`, `ProgramSlot`,
  `buildProgram(sessions, contributions, timezone) -> ProgramDay[]`, and
  `detectConflicts(program) -> Conflict[]`.
- `ProgramOverview` renders parallel sessions across time only when published
  data exists; otherwise `ProgramStatus` renders the scheduled placeholder.

- [ ] **Step 1: Write failing program tests**

Assert timezone-stable ordering, overnight/invalid ranges, overlapping sessions
in the same room, dangling contribution IDs, empty/scheduled program states, and
day slug generation.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test:unit -- tests/unit/program.test.ts`  
Expected: FAIL with missing program module.

- [ ] **Step 3: Implement program normalization and validation**

Build days/slots from session Markdown, detect actionable content errors at
build time, and never infer the conference timezone from the build machine.

- [ ] **Step 4: Implement overview, day routes, and linear alternative**

On wide screens, show a readable time/room overview; on mobile and at 200% zoom,
default to a day/session list. Provide filters for day, room, and session kind
only after the full HTML list renders.

- [ ] **Step 5: Implement intentional unpublished/empty states**

Before publication, show expected timing and links to news/important dates
rather than an empty grid. A legitimately empty filtered day explains that no
sessions match and offers reset.

- [ ] **Step 6: Verify program journeys**

Run:
`npm run test:unit -- tests/unit/program.test.ts && npm run build && npm run test:e2e -- tests/e2e/program.spec.ts`  
Expected:
timezone, keyboard, mobile, no-JS, state, and axe tests pass.

- [ ] **Step 7: Commit**

```bash
git add src/lib/visualizations/program.ts src/components/visualizations/ProgramOverview.astro src/components/program src/scripts/program-overview.ts src/pages/program tests/unit/program.test.ts tests/e2e/program.spec.ts
git commit -m "feat: add program overview and publication states"
```

---

### Task 9: Maintainer, contributor, and agent documentation

**Files:**

- Create: `README.md`
- Create: `CONTRIBUTING.md`
- Create: `AGENTS.md`
- Create: `LICENSE`
- Create: `THIRD_PARTY_NOTICES.md`
- Create: `docs/content-guide.md`
- Create: `docs/new-year-checklist.md`
- Create: `docs/deployment.md`
- Create: `.github/CODEOWNERS.example`
- Create: `.github/ISSUE_TEMPLATE/content-correction.yml`
- Create: `.github/ISSUE_TEMPLATE/bug-report.yml`
- Create: `.github/ISSUE_TEMPLATE/config.yml`
- Create: `.github/pull_request_template.md`
- Test: `tests/unit/documentation.test.ts`

**Interfaces:**

- `README.md` is the five-minute entry point and links rather than duplicates
  detailed guides.
- `CONTRIBUTING.md` is the human editorial/engineering workflow.
- `AGENTS.md` is the coding-agent contract and lists authoritative sources,
  invariants, safe commands, and verification requirements.
- `docs/deployment.md` consumes placeholders `<github-org>`, `<repository>`, and
  `<conference-domain>` until the user supplies live values.

- [ ] **Step 1: Write failing documentation contract tests**

Assert the GPL file begins with the GPLv3 text/title, `package.json` has the
matching SPDX expression, all documented npm commands exist, every content
collection has an example/link, `AGENTS.md` names every global
content/deployment invariant, and deployment docs cover repository URL, custom
domain, DNS verification, HTTPS, environment protection, and rollback.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test:unit -- tests/unit/documentation.test.ts`  
Expected: FAIL because documentation is missing.

- [ ] **Step 3: Write README and detailed guides**

Document initial setup, content states, Markdown frontmatter, image
licensing/alt text, policy review, date provenance/AoE, visualization fallback
expectations, theme changes, yearly reset, and dev/production commands.

- [ ] **Step 4: Write agent and contribution governance**

`AGENTS.md` tells agents to read `design.md`, preserve user changes, use
Markdown as authority, avoid deadline duplication, run scoped then full checks,
preserve base safety/accessibility, and never publish drafts. `CONTRIBUTING.md`
defines CODEOWNERS expectations for policy and CI changes without hardcoding
unavailable GitHub usernames.

- [ ] **Step 5: Add GPLv3 and third-party boundaries**

Use the complete unmodified GNU GPL version 3 license text with a project
copyright notice where appropriate. `THIRD_PARTY_NOTICES.md` records that
placeholder original assets are project-licensed and provides fields for future
fonts/logos/photos/documents; do not claim GPL ownership of third-party assets.

- [ ] **Step 6: Add issue and pull-request templates**

Capture affected URL/content file, authoritative source, date/timezone,
accessibility impact, screenshots where useful, policy owner approval, and
verification performed.

- [ ] **Step 7: Verify documentation**

Run:
`npm run test:unit -- tests/unit/documentation.test.ts && npm run lint && npm run format:check`  
Expected:
all pass.

- [ ] **Step 8: Commit**

```bash
git add README.md CONTRIBUTING.md AGENTS.md LICENSE THIRD_PARTY_NOTICES.md docs .github/CODEOWNERS.example .github/ISSUE_TEMPLATE .github/pull_request_template.md tests/unit/documentation.test.ts
git commit -m "docs: add EuroVis maintenance and contribution guides"
```

---

### Task 10: CI, GitHub Pages deployment, and custom-domain readiness

**Files:**

- Create: `.github/workflows/ci.yml`
- Create: `.github/workflows/deploy.yml`
- Create: `.github/workflows/link-check.yml`
- Create: `.github/dependabot.yml`
- Create: `scripts/check-generated-links.mjs`
- Create: `scripts/check-external-links.mjs`
- Create: `tests/unit/workflows.test.ts`
- Create: `tests/e2e/deployment-base.spec.ts`
- Modify: `astro.config.mjs`
- Modify: `docs/deployment.md`

**Interfaces:**

- `ci.yml`: PR/push validation with `npm ci`, checks, unit tests, production
  subpath build, internal links, Playwright, and failure artifacts.
- `deploy.yml`: protected-main/manual GitHub Pages deployment with concurrency
  and only `contents: read`, `pages: write`, `id-token: write`.
- `link-check.yml`: scheduled/manual external link reporting that does not make
  unrelated PRs flaky.
- `check-generated-links.mjs <dist-dir> <base>` exits nonzero for broken
  internal links/assets/fragments and reports the source HTML file.

- [ ] **Step 1: Write failing workflow contract and deployment-base tests**

Parse workflow YAML and assert Node 24, `npm ci`, all required gates, minimal
permissions, main/manual deploy triggers, `github-pages` environment, deployment
concurrency, official Astro/Pages actions, scheduled external checks, and
Dependabot coverage. E2E tests directly open representative routes and 404 under
`/eurovis-test/`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test:unit -- tests/unit/workflows.test.ts`  
Expected: FAIL because workflows are absent.

- [ ] **Step 3: Implement internal and external link checkers**

Internal checks operate on generated HTML and understand `BASE_PATH`, trailing
slashes, fragments, and static assets. External checks use bounded
concurrency/timeouts, distinguish transient/network failures from definite 4xx
results, and output a Markdown issue body.

- [ ] **Step 4: Implement CI and scheduled link workflows**

Use maintained official major action tags, npm caching, Playwright browser
caching where reliable, and upload reports only on failure. Give PR CI read-only
permissions. Configure Dependabot for npm and GitHub Actions.

- [ ] **Step 5: Implement GitHub Pages deployment workflow**

Use `withastro/action` to build/upload and `actions/deploy-pages` to deploy. Set
`site`/`base` from repository variables `SITE_URL` and `BASE_PATH`, with safe
repository-URL defaults documented in `docs/deployment.md`. Do not create
`public/CNAME` until an exact custom domain is supplied.

- [ ] **Step 6: Verify the repository-subpath production artifact**

Run:
`SITE_URL=https://org.github.io BASE_PATH=/eurovis-test/ npm run build && node scripts/check-generated-links.mjs dist /eurovis-test/ && npm run test:e2e -- tests/e2e/deployment-base.spec.ts`  
Expected:
all routes, fragments, assets, canonical URLs, and 404 links pass.

- [ ] **Step 7: Verify the custom-domain production artifact**

Run:
`SITE_URL=https://conference.example BASE_PATH=/ npm run build && node scripts/check-generated-links.mjs dist / && npm run test:e2e -- tests/e2e/deployment-base.spec.ts`  
Expected:
all pass with root-relative deployment and no repository prefix.

- [ ] **Step 8: Run the complete local CI equivalent**

Run:
`npm run format:check && npm run lint && npm run check && npm run validate:content && npm run test:unit && npm run build && node scripts/check-generated-links.mjs dist / && npm run test:e2e`  
Expected:
every command exits 0; no serious axe violations; no draft content in `dist/`.

- [ ] **Step 9: Commit**

```bash
git add .github/workflows .github/dependabot.yml scripts tests/unit/workflows.test.ts tests/e2e/deployment-base.spec.ts astro.config.mjs docs/deployment.md package.json package-lock.json
git commit -m "ci: validate and deploy the conference site"
```

---

### Task 11: Visual QA, content QA, and live GitHub handoff

**Files:**

- Modify: files identified by QA only
- Create when domain is known: `public/CNAME`
- Update when live coordinates are known: `src/data/conference.ts`
- Update when live coordinates are known: `docs/deployment.md`

**Interfaces:**

- Consumes: complete repository from Tasks 1–10.
- Produces: verified desktop/mobile screenshots, a passing CI-equivalent run,
  and exact GitHub/domain setup commands for the chosen
  organization/repository/domain.

- [ ] **Step 1: Run full automated verification from a clean install**

Run:
`npm ci && npm run format:check && npm run lint && npm run check && npm run validate:content && npm run test:unit && npm run build && node scripts/check-generated-links.mjs dist / && npm run test:e2e`  
Expected:
all exit 0.

- [ ] **Step 2: Perform responsive visual review**

Capture and inspect Home, navigation open, Important dates, Calls,
author/reviewer guidelines, Program scheduled/published, Venue, and 404 at
320px, 768px, 1280px, 200% zoom, dark/high-contrast platform settings where
available, and reduced motion. Correct only observed issues and rerun affected
tests.

- [ ] **Step 3: Perform manual accessibility/content review**

Keyboard-test the entire primary navigation and all filters; inspect
landmark/heading/accessibility trees; disable JavaScript; verify
dates/provenance/status copy; verify author/reviewer required sections and
actionable placeholders.

- [ ] **Step 4: Re-run the full suite after QA fixes**

Run the Step 1 command again.  
Expected: all exit 0 after final changes.

- [ ] **Step 5: Prepare live GitHub setup once the user supplies coordinates**

Required inputs: `<github-org>`, `<repository>`, `<conference-domain>`, DNS
owner/provider, environment approval preference, and preview preference. Show
the resolved `gh repo create`, repository-variable, Pages/environment, and
branch-protection operations before executing external mutations. If no
coordinates are supplied, leave the local repository fully ready and report
these as the only deployment blockers.

- [ ] **Step 6: Configure the custom domain once authorized**

Add `public/CNAME`, set `SITE_URL=https://<conference-domain>` and `BASE_PATH=/`
repository variables, deploy, then guide/verify GitHub organization domain
verification, provider DNS records from GitHub's current documentation,
certificate issuance, and Enforce HTTPS. Never guess DNS records or change DNS
without access and explicit target authorization.

- [ ] **Step 7: Verify live production and rollback**

Check the production URL, representative deep links, canonical URL, 404, assets,
and HTTPS. Document the deployed commit SHA and exercise/document a revert-based
rollback without intentionally taking production down.

- [ ] **Step 8: Commit final local adjustments**

```bash
git add -A
git commit -m "chore: finalize the EuroVis conference template"
```

Do not use `git add -A` until `git status --short` has been reviewed and
confirms that every remaining change belongs to this task.

## Plan self-review

- **Spec coverage:** Tasks 1–11 cover the technical foundation, yearly theme,
  every requested Markdown content class, content states, 404/loading/empty UX,
  audience navigation, all three visual overviews, GPL/governance documentation,
  CI, GitHub Pages, custom domains, responsive/accessibility QA, and yearly/live
  handoff. No design requirement is intentionally omitted.
- **Step scan:** Every implementation step names one focused responsibility and
  its verification; code bodies are left to the implementer except where an
  external command/contract is the decision being recorded.
- **Type consistency:** Tasks 3 and 5 own collection/query types; Tasks 6–8
  consume those records through named pure builders. Path/theme/config
  interfaces are created in Task 2 and consumed thereafter without alternate
  names.
- **Review Focus:** Draft leakage and malformed content are pinned to Task 3;
  base-path behavior is pinned to Tasks 2 and 10; no-JavaScript exact
  alternatives are pinned to Tasks 6–8.
- **Proportion:** The plan is detailed because the approved design is a complete
  reusable repository, but implementation bodies and visual CSS are not
  dictated; tasks encode interfaces, tests, fixed values, and acceptance
  boundaries.
