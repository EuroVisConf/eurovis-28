# Contributing to the EuroVis website

Small, focused pull requests are easiest for a volunteer organizing team to
review. State what visitors gain and name the responsible chair for policy or
date changes. This site is the source of truth for its edition; do not cite or
link earlier editions' sites as a source.

Taking the site over for a new conference year? Start with
[the yearly update guide](docs/yearly-update-guide.md).

## Content-only changes

Edit the relevant Markdown file. Frontmatter is validated during the build.

```yaml
---
title: Call for Example Contributions
summary: A one-sentence description written for prospective contributors.
state: scheduled
expected: February 2029
nextAction:
  label: Read the author guidelines
  href: /guidelines/authors/
---
```

- Use `draft` for internal work. Drafts never enter production output.
- Use `scheduled` when a public route is useful before its full content exists;
  always provide `expected` and `nextAction`.
- Use `published` only after its owner confirms the content.
- Deadlines live only in `src/content/calls/*.md`. Give each one an ISO
  timestamp at 23:59 with `-12:00` for AoE and a `kind`.
- A date carried over from an earlier edition is `status: reference` with its
  `referenceYear`; never present it as current.
- Tracks set `category: track` (official call) or `category: award` (awards and
  nominations); the calls page, home page and timeline group by it.
- Yearly facts (dates, city, venue, links) belong in `src/data/conference.ts`,
  not in pages or components.
- In Markdown, do not use root-relative links such as `[x](/about/)`; they break
  under a repository subpath. Name the page instead.
- Provide useful alt text and record image credit/license.
- Do not place private submission or reviewer information in this repository.

## Policy-sensitive changes

Author guidelines, reviewer guidelines, the code of conduct, accessibility,
privacy, fees, and submission dates require review by their named owner. Update
`lastReviewed` only when that review actually happened.

## Interface and infrastructure changes

Preserve the static HTML fallback, keyboard access, 320px layout, reduced
motion, and deployment under both `/repository/` and `/`. Visualizations must
expose the same exact facts as nearby text or tables, and marks must not rely on
colour alone.

### Colours

Use the palette from `src/data/theme.ts` through the utility classes in
`src/styles/utilities.css` (`bg-`, `text-`, `border-`, `fill-`, `stroke-` plus a
token such as `primary-700`). For hover, focus or pseudo-elements, use
`var(--<token>)`. Never write a hex value, `rgb()`, `white` or `black` in a
component; a unit test rejects it.

- `primary` (blues in 2028): text, headings, links, lines, quiet panels.
- `accent` (purples): the everyday accent, such as active navigation, focus,
  pills and page header bands.
- `callout` (sands): only the LaTeX author template, reviewer guidelines and
  deadlines.

Check contrast for every new text and background pair (4.5:1 for text, 3:1 for
marks).

Before opening a pull request:

```sh
npm run format:check
npm run lint
npm run check
npm run test:unit
npm run build
npm run test:e2e   # first time: npx playwright install chromium
```

`npm run test:e2e` serves the build on port 4329, so it can run next to
`npm run dev`.

Describe the routes tested and include narrow/wide screenshots for visual
changes.
