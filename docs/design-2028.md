# EuroVis 2028 website — design record

**Status:** Adopted for EuroVis 2028 (Paris)  
**First written:** 2026-11-19, updated December 2026  
**Audience:** yearly conference organizers, web chairs, track chairs, authors,
reviewers, attendees, and repository contributors

This is the design record behind the EuroVis 2028 site: why it is built the way
it is, which approaches were rejected, and the principles later editions should
keep. For practical instructions see [the docs index](README.md).

> **What the 2028 edition settled on.** A compact academic-editorial layout; the
> wide EuroVis Paris logo as the home page heading on a light background; a
> role-tiered palette (`primary` blues for structure, `accent` purples as the
> everyday accent, `callout` sands reserved for the LaTeX template, reviewer
> guidelines and deadlines) applied through utility classes; official tracks
> separated from awards and nominations; inherited dates shown as labelled
> planning references with no links back to earlier editions' sites; a zoomable
> deadline timeline with Today and conference-start rules; and a daily rebuild
> so date-dependent output stays current. Where the sections below describe an
> earlier large-hero visual treatment, this summary and section 11 take
> precedence; the content architecture and maintenance principles are unchanged.

## 1. Intent

Build a reusable Astro template for each yearly EuroVis website. The template
must make the information people need easiest to find, make unfinished content
look intentionally unfinished rather than broken, and let conference volunteers
change content safely through small Markdown pull requests.

The repository is both a conference website and an operational handoff. A new
organizing team should be able to fork or use the template, edit one conference
configuration, replace brand assets, add Markdown content, and deploy without
relearning the architecture.

## 2. Goals

- Organize navigation around visitor goals: attend, submit, review, explore the
  program, and learn about the conference.
- Store calls, tracks, guidelines, workshops, events, news, and program material
  as structured Markdown with validated frontmatter.
- Treat deadlines and program data as visualization-ready content rather than
  copy embedded in page templates.
- Provide useful visual overviews of deadlines, tracks, and the program while
  retaining complete accessible text/table alternatives.
- Make the yearly visual identity configurable through a small token file and
  replaceable logo/font assets.
- Support a fast local development loop and a production-equivalent preview.
- Validate content, links, accessibility, and the production build in CI.
- Deploy the production build to GitHub Pages and support a custom domain owned
  through GitHub Pages.
- Explain repository conventions to both people and coding agents.

## 3. Non-goals

- A live CMS, database, attendee account system, registration system, or paper
  submission system.
- Replacing PCS, the registration provider, proceedings, or archival services.
- A client-rendered single-page application.
- A single repository containing every historical EuroVis website. Each year is
  intended to inherit the template and then evolve independently.
- Generative decoration, ornamental dashboards, or visualizations without a
  concrete information task.

## 4. Anti-goals

The result has failed even if it builds when:

- volunteers must edit Astro components to publish ordinary conference content;
- the same deadline is copied into several files;
- an empty page renders only a heading or looks like a CSS/loading failure;
- important guidance is hidden in one long page without a contents outline;
- navigation mirrors the repository structure instead of participant needs;
- visualizations are the only way to obtain exact values;
- yearly branding requires searching and replacing color values across CSS;
- the site only works at `/` and breaks under a GitHub Pages repository base;
- routine contributions require maintainers to understand the whole codebase.

## 5. Findings from the references

### Current EuroVis 2027 site

The current site has the necessary broad categories, is already built with
Astro, and is tracker-free. Its desktop navigation exposes many destinations at
once, however, and important visitor tasks are spread across category menus.
Several published routes, including the full program and reviewer guidelines,
currently contain only a heading; there is no publication status, expected date,
subscription route, or next action. Author guidance is useful but presented as a
long undifferentiated page. The new template keeps the breadth while improving
wayfinding, scannability, and unfinished states.

### EuroVis timeline prototype

The timeline establishes important content semantics that the template should
retain:

- exact dates and `23:59 Anywhere on Earth` semantics;
- published dates distinguished from previous-year planning references;
- a visible source year on every planning reference;
- filtering by track;
- a chronological desktop overview and an intentionally linear mobile view;
- exact textual lookup alongside the visualization;
- ordering by the next relevant submission milestone.

The production template will move this information into validated Markdown
frontmatter and render both the visual timeline and accessible list from that
single source.

### Commonplace repository

The referenced checkout contains a concise README, GPLv3 license, and detailed
implementation plans, but no tracked root `AGENTS.md` or `CONTRIBUTING.md` on
`main` or `facelift`. This design adopts its operational, concrete documentation
style and proposes new EuroVis-specific agent and contributor documents rather
than copying unavailable files.

## 6. Approaches considered

### A. Content-first static Astro site — selected

Use local Markdown content collections, strict schemas, build-time rendering,
and small progressively enhanced visualizations. Git is the editorial workflow.

This offers readable diffs, durable history, low hosting cost, strong
performance, and a simple yearly handoff. It fits a volunteer-maintained
conference whose content changes through reviewable announcements rather than
minute-by-minute updates.

### B. Headless CMS backed Astro site

A CMS offers form-based editing and editorial roles but introduces credentials,
service continuity, schema synchronization, preview infrastructure, and vendor
ownership. It weakens the portable yearly-template goal. It can be added later
through an Astro content loader without changing page contracts, but is not part
of the starter.

### C. Multi-year monorepo

A shared package plus a site per year could centralize fixes, but it couples
independent organizing teams and makes historical sites dependent on current
tooling. The preferred model is a versioned template repository from which each
year starts, with selected improvements contributed back upstream.

## 7. Information architecture

Primary navigation uses five audience tasks and one home route:

```text
Home
├── Attend
│   ├── Registration
│   ├── Venue & travel
│   ├── Accessibility
│   ├── Social events
│   └── Code of conduct
├── Submit
│   ├── Calls & tracks
│   ├── Important dates
│   ├── Author guidelines
│   └── Submission system
├── Review
│   ├── Reviewer guidelines
│   ├── Ethics & conflicts
│   └── Reviewing timeline
├── Program
│   ├── Schedule
│   ├── Speakers
│   ├── Workshops
│   └── Colocated events
└── About
    ├── EuroVis
    ├── Organizers
    ├── Partners
    ├── News
    └── Contact
```

Desktop navigation may expose one task-focused panel at a time. Mobile uses a
plain expandable menu with the same labels and ordering. Breadcrumbs appear on
content pages. A local contents outline is generated for long guidelines.

## 8. Page and content states

Every routable content entry has a required state:

- `draft`: excluded from production navigation and production route generation;
- `scheduled`: route is published with a purposeful “Coming soon” panel;
- `published`: full content is published.

A scheduled page must specify `expected` (exact date or human-readable period),
`summary`, and at least one useful next action such as viewing important dates,
reading last year's guidance, or contacting the responsible chair. The page
never renders as a blank heading.

Loading indicators are reserved for genuinely asynchronous enhancement. The
static content is present in the initial HTML. A visualization enhancement uses
an inline labelled skeleton only while its JavaScript loads, then replaces it;
if enhancement fails, the exact accessible list/table stays visible. Navigation
shows a subtle progress affordance only for real delayed navigations, avoiding a
false loading flash on normal page loads.

The custom `404` page explains that the page may have moved or may not yet be
published and offers search-like navigation links to Important dates, Calls,
Program, and Home. It must work under the configured GitHub Pages base path.

## 9. Content architecture

### Principle

Markdown is the contribution interface. Each meaningful editorial unit gets a
small file with typed frontmatter and ordinary Markdown body text. Components
query collections; content files never import UI components. This intentionally
uses `.md`, not MDX, so content contributors cannot accidentally add arbitrary
runtime code.

### Proposed repository structure

```text
.
├── .github/
│   ├── ISSUE_TEMPLATE/
│   ├── pull_request_template.md
│   └── workflows/
│       ├── ci.yml
│       ├── deploy.yml
│       └── link-check.yml
├── public/
│   ├── brand/
│   │   ├── logo.svg
│   │   └── social-card.png
│   ├── fonts/
│   ├── documents/
│   ├── favicon.svg
│   ├── robots.txt
│   └── CNAME                 # added only for a configured custom domain
├── src/
│   ├── assets/
│   │   └── images/
│   ├── components/
│   │   ├── content/
│   │   ├── navigation/
│   │   ├── states/
│   │   └── visualizations/
│   ├── content/
│   │   ├── calls/
│   │   │   └── full-papers.md
│   │   ├── events/
│   │   │   ├── workshops/
│   │   │   └── colocated/
│   │   ├── guidelines/
│   │   │   ├── authors.md
│   │   │   └── reviewers.md
│   │   ├── news/
│   │   ├── pages/
│   │   │   ├── code-of-conduct.md
│   │   │   ├── registration.md
│   │   │   └── venue.md
│   │   ├── people/
│   │   ├── program/
│   │   │   ├── sessions/
│   │   │   └── contributions/
│   │   └── tracks/
│   │       └── full-papers.md
│   ├── data/
│   │   ├── conference.ts
│   │   ├── navigation.ts
│   │   └── theme.ts
│   ├── layouts/
│   ├── lib/
│   │   ├── content-state.ts
│   │   ├── dates.ts
│   │   ├── paths.ts
│   │   └── visualizations.ts
│   ├── pages/
│   │   ├── 404.astro
│   │   ├── index.astro
│   │   └── [...route].astro
│   ├── styles/
│   │   ├── global.css
│   │   ├── prose.css
│   │   └── tokens.css
│   └── content.config.ts
├── tests/
│   ├── content/
│   ├── unit/
│   └── e2e/
├── AGENTS.md
├── CONTRIBUTING.md
├── LICENSE
├── README.md
├── astro.config.mjs
├── docs/
│   └── design-2028.md
├── package.json
├── playwright.config.ts
└── tsconfig.json
```

`tracks` explains the identity and scope of a track. `calls` contains the actual
call for participation and owns that track's deadline milestones. This avoids
copying dates into a separate timeline data file. Guidelines are split by
audience and may link to one or more tracks. Program sessions and contributions
are separate so schedule changes do not rewrite accepted-contribution metadata.

### Example track file

```yaml
---
title: Full Papers
slug: full-papers
shortTitle: Full papers
state: published
summary: Original research contributions in visualization and visual analytics.
chairs:
  - person: jane-doe
contact: full-papers@example.org
call: full-papers
order: 10
accent: blue
---
```

The body explains scope, fit, and track-specific context.

### Example call file

```yaml
---
title: Call for Full Papers
slug: full-papers
state: published
track: full-papers
submissionUrl: https://new.precisionconference.com/
deadlines:
  - id: abstract
    label: Abstract submission
    at: 2026-11-23T23:59:00-12:00
    kind: submission
    status: published
  - id: paper
    label: Paper submission
    at: 2026-12-02T23:59:00-12:00
    kind: submission
    status: published
---
```

The `-12:00` offset encodes AoE exactly. Reference dates use `status: reference`
and a `referenceYear`. Schema validation rejects reference milestones without
their source year and published milestones with one. The site is the source of
truth, so dates carry no outbound source links.

### Guidelines

Guidelines use Markdown headings to create a sticky contents outline and typed
frontmatter for ownership and review:

```yaml
---
title: Reviewer guidelines
audience: reviewers
state: scheduled
expected: January 2027
summary: How to evaluate EuroVis submissions fairly, constructively, and safely.
owners:
  - papers-chairs
appliesTo:
  - full-papers
lastReviewed: 2026-11-19
nextAction:
  label: Read the reviewing timeline
  href: /review/
---
```

Author and reviewer guidance are treated as high-risk content. Their templates
include required sections for eligibility/scope, process, anonymization, ethics,
AI use, conflicts of interest, accessibility, supplementary material, decision
criteria, constructive feedback, confidentiality, and escalation/contact.
Schemas ensure ownership and review dates exist; editorial review ensures the
required policy content is meaningful.

## 10. Visual overview strategy

Visualization is part of the conference's subject and should improve decisions,
not merely brand the page.

### Deadline explorer

- One source: `calls/*.md` deadline frontmatter.
- Desktop: tracks as lanes across a shared time scale.
- Mobile: chronological vertical spines per track.
- Filters: track, milestone kind, and published/reference status.
- Marks expose exact label, date, timezone, status, and reference year.
- An accessible chronological list remains adjacent and synchronized.

### Track landscape

A compact overview compares track scope, contribution type, page/format limits,
submission window, and review model. It is rendered as an aligned matrix on wide
screens and comparison rows on mobile, with links to full calls. This helps a
prospective author answer “where does my work fit?” without opening every call.

### Program overview

Once sessions exist, the program page provides:

- a day/time grid for spatial overview;
- filters for track, session type, room, and accessibility mode;
- a conflict-safe personal selection stored only in local browser storage;
- a print-friendly chronological agenda;
- the complete schedule as semantic HTML before enhancement.

Visualizations use SVG or CSS/HTML generated from small TypeScript geometry
helpers. No charting dependency is added initially. This keeps the bundle small,
allows conference-specific responsive behavior, and makes exact accessible
fallbacks part of the same component. A charting library may be introduced only
when a concrete visualization cannot reasonably be expressed with these tools.

## 11. Visual design system

### Direction

The visual idea is a “visualization conference field guide”: precise plotting,
clear annotations, and deliberate use of the conference's own data. The
signature element is the live conference timeline/plotting language. Surrounding
surfaces remain calm and typographically disciplined.

The design avoids decorative gradients, repetitive floating cards, arbitrary
dashboard metrics, and motion applied to every section.

### Palette and color utilities

Colors come from a tiered palette in `src/data/theme.ts`, named by role so a
yearly rebrand changes values there and nothing in markup. The EuroVis 2028
values come from the conference designer:

| Tier               | Tokens                                                                                                                                                        | Role                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `primary` (blues)  | `primary-900` `#111b20`, `primary-700` `#223540`, `primary-500` `#436b80`, `primary-300` `#7fafca`, `primary-100` `#b1cfdf`, `primary-50` `#e4eef4` (derived) | Structure: text, headings, bands, links, lines, quiet surfaces                      |
| `accent` (purples) | `accent-700` `#806e89`, `accent-400` `#b396be`, `accent-100` `#d8d0dd`                                                                                        | The default accent: active navigation, hover, focus ring, pills, plot marks         |
| `callout` (sands)  | `callout-700` `#77674b`, `callout-400` `#e8cb91`, `callout-100` `#eae4d7`                                                                                     | Reserved for what must stand out: template download, reviewer guidelines, deadlines |
| `paper`            | `#ffffff`                                                                                                                                                     | Reading surface                                                                     |

`themeCss()` emits each token as a CSS variable (`--primary-700`) on `<html>`.
`src/styles/utilities.css` provides `bg-`, `text-`, `border-`, `fill-` and
`stroke-` classes for every token. Apply colors in markup, for example
`class="bg-primary-700 text-paper"`. States that markup cannot express (hover,
focus, pseudo-elements, translucency via `color-mix`) use `var(--<token>)` in
component CSS. Raw color literals are rejected by
`tests/unit/palette-usage.test.ts`. When a utility sets a border color, the
component sets only `border-*-width` and `border-*-style`; a colorless
`border: 1px solid` shorthand would reset the color.

Contrast on white: `primary-900` 17.5, `primary-700` 12.7, `primary-500` 5.7,
`callout-700` 5.5, `accent-700` 4.7. `primary-300`, `accent-400` and
`callout-400` are for dark surfaces, large marks, or backgrounds under dark
text. Text on sand stays `primary-900`/`primary-700`. On dark surfaces the focus
ring switches to `accent-400`.

Every semantic pairing is checked to WCAG AA. Track colors are never the only
status channel; labels, shapes, and patterns carry the same meaning.

Typography uses a self-hosted variable sans face selected by the yearly team,
with a system fallback. The starter may use Atkinson Hyperlegible Next (subject
to its redistributed font license) for unusually clear UI/body text and a
contrasting, restrained display face only if it materially supports that year's
identity. Font files and license notices live in `public/fonts/`. Body measure
is limited to approximately 72 characters.

`src/data/theme.ts` owns the palette and logo. A yearly update changes this
file, `public/brand/` and `public/favicon.svg`; components never contain raw
colors or logo paths.

### Responsive composition

```text
Mobile                         Wide
┌────────────────────┐         ┌──────────────────────────────────────┐
│ EuroVis  Year  Menu│         │ EuroVis Year  Attend Submit ...     │
├────────────────────┤         ├──────────────────────────────────────┤
│ Date · city        │         │ Date · city                         │
│ EUROVIS 20XX       │         │ EUROVIS 20XX     Next deadline      │
│ [Submit] [Attend]  │         │ Purpose statement [Submit] [Attend] │
├────────────────────┤         ├──────────────────┬───────────────────┤
│ Next deadline      │         │ Deadline plot    │ Status / actions  │
├────────────────────┤         ├──────────────────┴───────────────────┤
│ Vertical timeline  │         │ News             Venue / events     │
├────────────────────┤         └──────────────────────────────────────┘
│ News / venue       │
└────────────────────┘
```

Content is left-aligned. Centered text is limited to compact system states such
as the 404 page. Navigation and program interactions have visible focus states,
44px minimum touch targets, reduced-motion behavior, and no hover-only content.

## 12. Technical stack

- **Runtime/build:** current stable Astro, pinned through `package-lock.json`.
- **Language:** strict TypeScript for configuration, schemas, data transforms,
  and progressive enhancement.
- **Content:** Astro build-time content collections using local `.md` files and
  schema validation in `src/content.config.ts`.
- **UI:** Astro components and semantic HTML; vanilla TypeScript only where an
  interaction cannot be expressed accessibly without JavaScript.
- **Styling:** plain layered CSS, CSS custom properties, and locally hosted
  fonts.
- **Unit/content tests:** Vitest for schema helpers, date handling, status
  logic, path generation, and visualization geometry.
- **Browser tests:** Playwright against the production build for navigation,
  empty states, 404 behavior, base-path behavior, responsive journeys, and core
  accessibility checks.
- **Accessibility:** automated Axe checks for representative pages plus manual
  keyboard, screen-reader landmark, zoom, contrast, and reduced-motion review.
- **Formatting/linting:** Prettier, ESLint, `astro check`, and Markdown linting.
- **Link validation:** internal link checking on every CI run and scheduled
  external link checking to avoid flaky pull requests caused by third parties.
- **Package manager:** npm, because it is available by default to organizers and
  is automatically detected by Astro's official GitHub action.
- **Node:** Node 24 in CI and documented local development; `.nvmrc` and the
  `engines` field keep environments aligned.

Astro's static output is the production artifact. There is no application server
and no production JavaScript framework runtime.

## 13. Development and production modes

```text
npm run dev           # Astro development server with drafts visible
npm run check         # types, Astro diagnostics, formatting, lint, content
npm test              # unit and content-contract tests
npm run build         # production static build; drafts excluded
npm run preview       # serve the production build locally
npm run test:e2e      # Playwright against the production build
```

Development may show draft content behind a clearly visible draft banner.
Production excludes drafts at query and route-generation boundaries. Scheduled
content remains intentionally visible. `npm run preview` uses the same base/site
settings as deployment so repository-subpath issues are caught before merge.

Only public configuration may use `PUBLIC_*` environment variables. The static
site must not require secrets to build. Conference identity belongs in versioned
configuration rather than environment variables.

## 14. GitHub and deployment design

### Repository model

Create a GitHub template repository, for example `eurovis-site-template`. A new
year is created with “Use this template,” then configured in a yearly repository
such as `eurovis-2028`. The yearly repository owns its content and deployment;
generic improvements are proposed back to the template.

Recommended protection for `main`:

- require pull requests;
- require CI, production build, content validation, and Playwright checks;
- require one approving review, with CODEOWNERS review for guidelines and CI;
- dismiss stale approvals after policy-content changes;
- block force pushes and branch deletion;
- enable Dependabot security updates and secret scanning where available.

### Environments

- **Pull requests:** CI builds the complete site. An optional later workflow may
  publish short-lived preview artifacts; GitHub Pages itself remains production.
- **Production:** pushes to protected `main` build and deploy to the
  `github-pages` environment using Astro's official `withastro/action` followed
  by `actions/deploy-pages`.
- **Manual deployment:** `workflow_dispatch` supports recovery and controlled
  redeployment of a known commit.

GitHub environment protection may require an approval before production deploys
if the organizing team wants a final web-chair gate. Concurrency is set so a
newer main build cancels an older in-progress deployment.

### GitHub Pages configuration

Two modes are supported by `astro.config.mjs`:

1. **Initial repository URL:** `site` is `https://<org>.github.io` and `base` is
   `/<repository>`. This allows deployment before DNS is ready.
2. **Custom domain:** `site` is `https://<conference-domain>`, `base` is `/`,
   and `public/CNAME` contains only `<conference-domain>`.

All internal URLs are created through Astro's URL handling or a tested `pathFor`
helper; no component assumes root deployment. Canonical URLs, RSS, sitemap,
OpenGraph metadata, and the 404 page use the configured `site` and `base`.

### Domain setup

The recommended long-term setup is a EuroVis-controlled subdomain such as
`20xx.eurovis.org` or another domain selected by the steering committee, pointed
at GitHub Pages. Exact naming remains an organizer decision and is not hardcoded
into the template.

Setup checklist:

1. Add the custom domain in repository **Settings → Pages**.
2. Add the same value to `public/CNAME` and `conference.siteUrl`.
3. For a subdomain, create a DNS `CNAME` to `<org>.github.io`.
4. For an apex domain, use GitHub's documented `A`/`AAAA` records and an
   appropriate `www` CNAME; do not invent or copy stale IP addresses from this
   design document.
5. Verify the domain in the owning GitHub organization to reduce takeover risk.
6. Wait for DNS and certificate issuance, then enable **Enforce HTTPS**.
7. Keep repository Pages settings, DNS ownership, and renewal contacts in the
   conference handover checklist rather than a personal account.

The deploy workflow does not create or mutate DNS. Domain registration and DNS
changes are external administrative actions and require access to the EuroVis
organization and DNS provider. The README will document the commands and UI
steps; the final setup is performed once the repository, organization, and exact
domain are known.

### Rollback and continuity

Every production deployment maps to a Git commit. Rollback is a revert on `main`
followed by the normal deploy, or a manual redeploy of the last known good
commit. The generated `dist/` directory is never committed. GitHub is not the
only copy: the repository can build on any static host, and the domain can be
repointed without changing content.

## 15. CI/CD workflows

`ci.yml` runs on pull requests and pushes:

1. checkout with pinned major action versions;
2. install Node and cache npm dependencies;
3. `npm ci`;
4. formatting, lint, Markdown lint, `astro check`, and content validation;
5. unit tests;
6. production build using repository-subpath configuration;
7. internal link and generated-page checks;
8. Playwright smoke/accessibility tests;
9. upload the built site and test reports as artifacts on failure.

`deploy.yml` runs only after protected-main validation, uses least-privilege
permissions (`contents: read`, `pages: write`, `id-token: write`), uploads the
Astro build through the official Astro Pages action, and deploys into the
`github-pages` environment.

`link-check.yml` runs on a schedule and manually, checks external destinations,
and opens or updates a maintainers' issue rather than blocking an unrelated
content pull request when a third-party site is temporarily unavailable.

Action versions are reviewed by Dependabot. For stronger supply-chain controls,
the yearly repository may pin actions to full commit SHAs; the template starts
with maintained official major tags and explains the tradeoff.

## 16. Documentation and governance

### `README.md`

Explains what the template provides, the five-minute local start, configuration,
content locations, commands, deployment modes, and how to start a new year. It
links to detailed contribution and agent instructions rather than duplicating
them.

### `CONTRIBUTING.md`

Provides contribution routes for:

- correcting a typo or link;
- adding news;
- adding or revising a track/call;
- updating author/reviewer policy;
- adding program sessions in bulk;
- changing the yearly theme;
- changing components or infrastructure.

It includes frontmatter examples, local validation commands, content-state
rules, image attribution/alt-text requirements, commit and pull-request
expectations, and an editorial checklist. Policy changes require the responsible
chair as a reviewer. Dates require a timezone; references require a source year.

### `AGENTS.md`

Gives coding agents a concise map of architecture, authoritative sources,
commands, and invariants. In particular:

- Markdown content is authoritative; never hardcode conference facts in UI;
- never duplicate deadlines or program records;
- preserve `site`/`base` path safety;
- do not publish draft content;
- scheduled content needs a useful placeholder and next action;
- exact values must accompany every visualization;
- guidelines are policy content and require human-owner review;
- do not change licensing, domains, organization settings, or external services
  without explicit authorization;
- run proportionate tests and report them before claiming completion.

Nested `AGENTS.md` files are not proposed initially; focused comments and schema
definitions should be enough. Add nested files only if a directory later needs
materially different rules.

### License

Project code and original template content use GNU GPL version 3 or later, with
the full license text in `LICENSE` and SPDX identifiers where appropriate.
Fonts, photographs, logos, paper templates, and third-party documents retain
their own licenses and must have attribution/license records. GPL coverage must
not be misrepresented as ownership of third-party conference assets.

## 17. Accessibility, privacy, and performance

- Target WCAG 2.2 AA.
- Semantic landmarks, a skip link, logical heading order, visible focus, and
  keyboard-operable menus/filters are baseline requirements.
- At 200% zoom and 320 CSS pixels, content does not require horizontal scrolling
  except a program grid that also provides a linear alternative.
- No cookie banner: the starter has no analytics, trackers, or third-party font
  requests. If analytics are added later, they require a separate privacy
  review.
- External embeds are opt-in click-through links by default.
- Static HTML contains the complete essential information.
- Set explicit image dimensions, prefer AVIF/WebP with fallbacks, and maintain a
  modest performance budget for the home page and visualization JavaScript.
- Respect `prefers-reduced-motion`; animation communicates state change and is
  never required to understand content.

## 18. Content lifecycle and yearly inheritance

Starting a new year should require these deliberate steps:

1. create a repository from the template;
2. update `conference.ts` (year, title, dates, city, hosts, contacts, URLs);
3. replace `public/brand` assets and select theme/font tokens;
4. set repository URL deployment and verify the initial build;
5. copy only intentionally retained policy Markdown, resetting its owners and
   `lastReviewed` value;
6. create track and call Markdown files, initially `draft` or `scheduled`;
7. add deadlines confirmed by the responsible chair;
8. configure the custom domain and HTTPS;
9. publish news, program, registration, and venue content as it becomes known;
10. archive the site after the conference while preserving durable URLs.

A `scripts/new-year` helper may later automate mechanical replacements, but the
first template keeps the reset process explicit and documented so policy and
dates are not carried forward accidentally.

## 19. Testing acceptance criteria

The implementation is ready when automated and manual verification demonstrates:

- a contributor can add a track, call, guideline, and news post using only
  Markdown and see schema errors for missing required data;
- every published deadline appears identically in its call, timeline, and exact
  list because all three query one record;
- draft entries are absent from a production build;
- scheduled entries display expectation and next-action content;
- the reviewer and author guideline routes never render empty;
- all primary tasks are reachable with keyboard and on a 320px-wide viewport;
- visualization filters retain an exact accessible alternative;
- direct navigation and the custom 404 work under `/repository-name/`;
- the same build works with a custom-domain root configuration;
- GitHub Actions can validate a pull request and deploy protected `main` with
  least-privilege permissions;
- the site remains usable with JavaScript disabled.

## 20. Decisions still required before live deployment

These do not block building the reusable template:

- GitHub organization and final repository name;
- exact custom domain and who controls its DNS;
- production conference year/content used for the first instantiated site;
- official logo and asset usage rights;
- final yearly font choices and redistribution rights;
- contact addresses and policy owners;
- whether the `github-pages` environment requires manual approval;
- whether pull requests receive publicly accessible preview deployments.

## 21. Builder boundaries

The implementation should prefer focused Astro components and small pure
helpers. Content schemas are public contributor interfaces and deserve tests.
Visualizations must query collections and must not create a second data model.
Deployment code must remain provider-light: GitHub Pages is the default, but the
static artifact must be portable.

Where this design leaves copy or yearly facts open, use clearly labelled
template content rather than inventing official conference policy. Where it
leaves a minor implementation detail open, prefer the smallest dependency and
the clearest HTML output.
