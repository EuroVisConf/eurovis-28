# Website structure

The site is a static [Astro](https://astro.build) build. Every page is generated
at build time from configuration (`src/data/`) and Markdown content
(`src/content/`); there is no server, database or CMS. Essential information
renders without JavaScript; scripts only add enhancements (menus, filters,
timeline zoom, the easter egg).

## Repository layout

```text
.
├── .github/
│   ├── workflows/          ci.yml, deploy.yml, link-check.yml (see ci-cd.md)
│   ├── ISSUE_TEMPLATE/     bug report and content-correction forms
│   ├── dependabot.yml      weekly npm and GitHub Actions updates
│   └── pull_request_template.md
├── docs/                   this documentation
├── public/                 copied to the site unchanged
│   ├── brand/              logos, social-card.svg/.png (link-preview image)
│   ├── assets/
│   │   ├── images/         photos and editorial graphics
│   │   ├── documents/      public PDFs
│   │   └── downloads/      LaTeX author template, generated website zip
│   └── favicon.svg
├── scripts/                build helpers (template zip, link checks, map data)
├── src/
│   ├── data/               configuration (see below)
│   ├── content/            Markdown content collections
│   ├── content.config.ts   schemas that validate every content file
│   ├── pages/              routes
│   ├── layouts/            BaseLayout (shell), ContentLayout (article pages)
│   ├── components/         UI building blocks
│   ├── lib/                pure TypeScript logic (unit tested)
│   └── styles/             tokens, utilities, global CSS
├── tests/
│   ├── unit/               Vitest: logic, content, conventions
│   └── e2e/                Playwright: journeys, accessibility, no-JS
├── template-files.json     files packed into the downloadable website zip
├── AGENTS.md               rules for coding agents
├── CONTRIBUTING.md         rules for human contributors
└── README.md
```

## Configuration: `src/data/`

| File                  | Owns                                                                                                                                                                          |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `conference.ts`       | Every yearly fact: name, year, dates, city, venue, contact, repository and issue links, socials, related links, LaTeX template path, venue address and organizer (event data) |
| `theme.ts`            | The colour palette (role-tiered tokens), logo paths and alt text, and the social share image                                                                                  |
| `navigation.ts`       | Header and mobile menu groups and links                                                                                                                                       |
| `archive.ts`          | Every past edition (year, city, coordinates, website) for the archive map and list                                                                                            |
| `europe-coastline.ts` | Generated map outline (from Natural Earth; regenerate with `scripts/generate-europe-coastline.py`)                                                                            |

Components never hardcode these facts; a unit test fails if the city or year
appears in pages, components, layouts, lib or navigation.

## Content: `src/content/`

Each folder is a collection whose frontmatter is validated by
`src/content.config.ts`. Every entry has a `state` (`draft`, `scheduled`,
`published`); drafts never reach production, and scheduled entries must say what
is expected and offer a next action.

| Collection   | Owns                                                                 | Rendered at                                      |
| ------------ | -------------------------------------------------------------------- | ------------------------------------------------ |
| `tracks`     | Scope, format, limits, review model; `category` (`track` or `award`) | `/tracks/<id>/`, calls page table, home          |
| `calls`      | Call text and **all deadlines**                                      | `/calls/<id>/`, `/submit/important-dates/`, home |
| `guidelines` | Author and reviewer guidelines                                       | `/guidelines/<id>/`                              |
| `pages`      | Venue, registration, code of conduct                                 | `/<id>/` via `src/pages/[page].astro`            |
| `news`       | Announcements                                                        | `/news/`, `/news/<id>/`, home                    |
| `partners`   | Sponsors (published only)                                            | Home partners band                               |
| `people`     | Organizers                                                           | `/about/`                                        |
| `program`    | Sessions and contributions                                           | `/program/`                                      |
| `events`     | Workshops and co-located events                                      | `/events/<type>/`                                |

Deadlines exist only in `calls`. Pages that show dates (home, timeline, call
pages) read them from there.

## Routes: `src/pages/`

| Route                                         | Purpose                                                                                                        |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `/`                                           | Hero logo, dates and venue; news, contribute (tracks then awards), next date per track, venue teaser, partners |
| `/submit/`, `/attend/`, `/review/`, `/about/` | Section indexes (cards built with `SectionIndex`)                                                              |
| `/calls/`                                     | Track comparison table and call lists, split into official tracks and awards & nominations                     |
| `/calls/<id>/`, `/tracks/<id>/`               | One call (with its deadlines) and one track                                                                    |
| `/submit/important-dates/`                    | Deadline timeline (filters, zoom, Today and conference lines) and exact dates list                             |
| `/guidelines/<id>/`                           | Author and reviewer guidelines                                                                                 |
| `/about/archive/`                             | Map and list of every previous edition                                                                         |
| `/news/`, `/program/`, `/events/<type>/`      | News, programme, events                                                                                        |
| `/<page>/`                                    | Markdown pages (venue, registration, code of conduct)                                                          |
| `/404`                                        | Not-found page                                                                                                 |

All internal links go through `pathFor()` (`src/lib/paths.ts`) so the site works
both at a domain root and under a repository subpath.

## Components: `src/components/`

| Folder            | Contents                                                                                                              |
| ----------------- | --------------------------------------------------------------------------------------------------------------------- |
| `navigation/`     | `SiteHeader` (logo, menus, LaTeX template button), `SiteFooter` (dates, standards, socials, links)                    |
| `content/`        | Section index cards, deadline list, utility rail, edition pills, partners band, author-template callout, social icons |
| `states/`         | Notices for scheduled content, empty states, loading indicator                                                        |
| `visualizations/` | `DeadlineExplorer` (timeline), `ArchiveMap`                                                                           |
| `program/`        | Programme overview                                                                                                    |
| `easter-eggs/`    | `ChickenRunner` (type `chicken` to open; optional and dismissible)                                                    |

## Logic: `src/lib/`

Pure functions with unit tests: dates and AoE formatting (`dates.ts`), content
states and queries (`content-state.ts`, `queries.ts`), home page status and next
date per track (`home.ts`), timeline model and zoom maths
(`visualizations/timeline.ts`, `visualizations/zoom.ts`), archive grouping,
partners, the LaTeX template link (`author-template.ts`), link-preview tags and
schema.org event data (`social.ts`), paths, and the chicken game model.

## Styles: `src/styles/`

| File            | Contents                                                                                |
| --------------- | --------------------------------------------------------------------------------------- |
| `tokens.css`    | Fonts, reading width, page width, radius, shadow                                        |
| `utilities.css` | One class per palette token and property: `bg-`, `text-`, `border-`, `fill-`, `stroke-` |
| `global.css`    | Base typography, links, focus ring, `.date-chip`, reduced-motion rules                  |

Palette values come from `theme.ts` and are written as CSS variables on `<html>`
(`--primary-700`, …). Components use utility classes in markup and
`var(--token)` for states; raw colour values are rejected by a unit test. See
[design-2028.md](design-2028.md) for the palette roles and contrast notes.

## Tests: `tests/`

- **Unit (Vitest)** cover logic, content contracts and conventions: palette
  usage, no hardcoded yearly facts, no links to earlier editions' sites, no
  root-relative Markdown links, brand assets, template archive contents.
- **End-to-end (Playwright)** cover primary journeys at desktop and 320 px,
  accessibility (axe), JavaScript-disabled rendering, the mobile menu, the calls
  page and the easter egg.
