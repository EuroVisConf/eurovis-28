# Adapting the site for a new conference year

This guide is for the chairs and volunteers who take this site over for the next
EuroVis (for example 2029). Almost everything a new edition changes lives in
**two configuration files, one folder of logos, and Markdown content**. You
should not need to edit Astro components; if you find yourself doing so for a
yearly fact (city, year, venue, colours), it belongs in configuration instead,
and a test will tell you so.

Work through the sections below, then tick off the checklist at the end.

## 0. Set up

1. Create the new repository from this template (or a branch of it).
2. Install and run it locally:

   ```sh
   npm install
   npm run dev        # http://localhost:4321, includes draft content
   ```

3. Before publishing anything, run the full check (section 9).

## 1. Conference identity: `src/data/conference.ts`

This file is the single source of yearly facts. Components read from it, so the
header, footer, home page, venue teaser, timeline and page titles update
together.

| Field                                     | What it is                                                                                    | Example (2028)                                                               |
| ----------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `name`, `shortName`, `year`               | Edition name and year                                                                         | `EuroVis 2028`, `EuroVis`, `2028`                                            |
| `startDate`, `endDate`                    | `YYYY-MM-DD`; leave unset until confirmed                                                     | `2028-05-29`, `2028-06-02`                                                   |
| `dateFallback`                            | Shown while dates are unset                                                                   | `Dates to be announced`                                                      |
| `city`, `country`, `timezone`             | Host location                                                                                 | `Paris`, `France`, `Europe/Paris`                                            |
| `venue`                                   | Venue name as shown in the footer and hero                                                    | `International Conference Center of Sorbonne Université (CICSU), Paris`      |
| `venueNote`                               | One sentence about the setting (home "Meet in …" block)                                       | `On the Pierre et Marie Curie campus in the heart of the Latin Quarter.`     |
| `venueAddress`, `organizer`               | Venue postal address (ISO country code) and organizing body, used in search-engine event data | `4 place Jussieu`, `75005`, `Paris`, `FR`; Eurographics Association          |
| `description`                             | Strapline above the dates                                                                     | `The Eurographics Conference on Visualization`                               |
| `contact`                                 | Organizing-team email (replace the placeholder!)                                              | `conference@example.org`                                                     |
| `repositoryUrl`, `issueUrl`               | Repository and its new-issue form ("Report a website issue")                                  | `https://github.com/EuroVisConf/eurovis-28`, `…/issues/new`                  |
| `socials`                                 | LinkedIn, Bluesky, GitHub URLs; empty string hides one                                        | `bluesky: 'https://bsky.app/profile/eurovisconf.bsky.social'`                |
| `relatedLinks`                            | Footer/About links (Eurographics, Digital Library)                                            | `{ label: 'Eurographics Association', url: 'https://www.eurographics.org' }` |
| `authorTemplate`                          | Path of the LaTeX author template zip under `public/`                                         | `/assets/downloads/eurovis28-latex-template.zip`                             |
| `registrationExpected`, `programExpected` | Wording while those pages are pending                                                         | `to be announced`                                                            |

The navigation labels in `src/data/navigation.ts` already use `conference.city`
("Getting to …"); edit that file only to add, rename or reorder menu entries.

## 2. Colours: `src/data/theme.ts`

### How the palette is organised

Colours are named by **role**, not by hue, so a rebrand changes only the hex
values in `theme.ts`; no markup changes.

| Tier      | Tokens                                  | Used for                                                                                                                            |
| --------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `primary` | `900`, `700`, `500`, `300`, `100`, `50` | Structure: body text (`900`), headings and dark bands (`700`), links and secondary text (`500`), lines (`100`), quiet panels (`50`) |
| `accent`  | `700`, `400`, `100`                     | The everyday accent: active navigation, hover, focus ring, pills, page header bands (`100`), decision marks on the timeline         |
| `callout` | `700`, `400`, `100`                     | **Only** for what must stand out: the LaTeX template button, reviewer guidelines, deadlines (date chips, submission marks)          |
| `paper`   | one value                               | Reading surface (normally white)                                                                                                    |

### Mapping a designer's palette

1. Ask the designer for a main colour family (darkest → lightest) and one or two
   accents. In 2028 that was blues (main), purples and sands (accents).
2. Map the main family to `primary-900 … primary-100`, the everyday accent to
   `accent-*`, and the "important" accent to `callout-*`.
3. `primary-50` is a very light tint for large panels. If the designer has no
   such colour, mix about 35 % of `primary-100` with white.
4. Keep the token **names**. Change only the values.

### Contrast rules (must hold for every new palette)

- Normal text needs **4.5:1** against its background; large text and UI marks
  need **3:1**. Check pairs with any contrast checker.
- Text on white uses `primary-900`, `primary-700`, `primary-500`, `accent-700`
  or `callout-700` only if each is ≥ 4.5:1 for the new values.
- Light tones (`primary-300`, `accent-400`, `callout-400`) are for dark
  backgrounds, large marks, or as backgrounds behind dark text — never as small
  text on white.
- Text on any callout background stays `primary-900` or `primary-700`.
- The focus ring is `accent-700`; on dark bands it switches to `accent-400`.
  Make sure both stay visible.
- [design-2028.md](design-2028.md) (section "Palette and color utilities") lists
  the 2028 ratios; update it with yours.

### Using colours in pages and components

- In markup, use the utility classes from `src/styles/utilities.css`:
  `bg-<token>`, `text-<token>`, `border-<token>`, `fill-<token>`,
  `stroke-<token>`, for example `class="bg-primary-700 text-paper"`.
- In component CSS (hover, focus, `::before`, translucency), use
  `var(--<token>)` or `color-mix(in srgb, var(--<token>) 30%, transparent)`.
- Never write a hex code, `rgb()` or `white`/`black` in a component.
  `tests/unit/palette-usage.test.ts` fails if you do.
- If a utility sets a border colour, set only `border-*-width` and
  `border-*-style` in CSS. A shorthand such as `border: 1px solid;` resets the
  colour (also caught by the test).
- Adding a token means adding it to `palette` in `theme.ts` **and** its five
  classes to `utilities.css`; `tests/unit/theme.test.ts` checks they match.

## 3. Logos and favicon: `public/brand/`, `public/favicon.svg`

| File                                           | Where it appears                            | Requirements                                                       |
| ---------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------ |
| Compact mark (2028: `eurovis28logo_mini.svg`)  | Header, beside the edition name             | Roughly 3:2, legible at 3 rem tall; set as `theme.logo.src`        |
| Wide logo (2028: `eurovis28logo_extended.svg`) | Home page heading (it is the page's `<h1>`) | Must work on a **light** background; set as `theme.heroLogo.src`   |
| White variants                                 | Available for dark surfaces                 | Optional                                                           |
| `public/favicon.svg`                           | Browser tab                                 | 64 × 64 viewBox, a very simple mark that reads at 16 px, `<title>` |

Steps:

1. Put the new files in `public/brand/` (SVG preferred; keep PNG copies for
   others' use) and remove the previous year's.
2. In `src/data/theme.ts` set `logo.src`, `logo.alt`, `heroLogo.src` and
   `heroLogo.alt`. Alt text must say exactly what the logo says, e.g.
   `EuroVis 2029 <City>`.
3. Redraw `public/favicon.svg` as a simplified version of the new mark using
   palette colours. `tests/unit/brand-assets.test.ts` checks its title, the
   `primary-700` background, and the `data-part` shapes; update the test if you
   change the design.
4. Update the brand file list in `template-files.json` (section 6) so the
   downloadable website template ships the new files.
5. If no logo exists yet, set `logo.placeholder: true`; the header shows a
   labelled placeholder instead.

### Social sharing card

When a page is shared on LinkedIn, Bluesky, X, Mastodon, Slack or in a
messenger, the preview shows `public/brand/social-card.png` (1200 × 630) with
the page title and description. Every page carries Open Graph and Twitter/X card
tags, news articles are marked as articles, and the home page includes
schema.org `Event` data (dates, venue, address) once both dates are set.

1. Edit `public/brand/social-card.svg` (logo, dates, city, venue; palette
   colours only, sand reserved for the usual callouts).
2. Render it:

   ```sh
   rsvg-convert -w 1200 -h 630 public/brand/social-card.svg -o public/brand/social-card.png
   ```

3. Update `socialImage.alt` in `src/data/theme.ts` to say what the card says.
4. After deploying, paste a page URL into a preview checker (for example
   LinkedIn's Post Inspector) to see the card; platforms cache previews, so
   re-scrape there after changing the image.

## 4. Content: `src/content/`

Everything visitors read is Markdown with a short frontmatter header. The
schemas in `src/content.config.ts` validate it, and `npm run check` reports
mistakes with the file name.

### Publication states

Every entry has a `state`:

- `draft`: never published. Use it while a chair is still writing.
- `scheduled`: visible, explains what is coming. Requires `expected` (when) and
  `nextAction` (`label` + `href`) so visitors always have a next step.
- `published`: final, confirmed information.

### Collections and who owns what

| Folder                | Owns                                                                                      | Notes                                                                                                                                                                                          |
| --------------------- | ----------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tracks/`             | Scope, format, page limits, review model                                                  | `category: track` (official call) or `award` (awards & nominations). `editionStatus`/`editionYear`: `current` + this year once confirmed, otherwise `reference` + the year the text comes from |
| `calls/`              | **Deadlines** (the only place dates live) and the call text                               | Each deadline: `at: 'YYYY-MM-DDT23:59:00-12:00'` (AoE), `kind` (`submission`, `notification`, `revision`, `camera-ready`), `status: published`, or `status: reference` + `referenceYear`       |
| `guidelines/`         | Author and reviewer guidelines, incl. "LaTeX template" and "Volunteer to review" sections | Set `owners` and `lastReviewed`                                                                                                                                                                |
| `pages/`              | Venue & travel, registration, code of conduct                                             | Venue: address, map links (OpenStreetMap and Google Maps), venue website                                                                                                                       |
| `news/`               | Announcements                                                                             | Newest first on the home page                                                                                                                                                                  |
| `partners/`           | Sponsors                                                                                  | Only `published` entries appear; logos need alt text, width and height, and recorded rights                                                                                                    |
| `people/`             | Organizers                                                                                | Replace the example record                                                                                                                                                                     |
| `program/`, `events/` | Sessions, contributions, workshops, co-located events                                     | Fill in when the programme is set                                                                                                                                                              |

Rules of thumb:

- Never copy a date into a page; link to the call or to Important dates.
- Carry last year's dates forward only as `status: reference` with their real
  `referenceYear`. They show as "<year> planning reference" and never become the
  "next deadline".
- Do not link to the previous edition's website as a source; this site is the
  source. The archive is the exception (below).
- Inside Markdown, do not write root-relative links like `[x](/about/)`; they
  break when the site is served from a repository subpath. Name the page in
  text, or link from a component with `pathFor`. A test checks this.

### Archive of previous editions: `src/data/archive.ts`

Add the edition that just finished at the top (year, city, country, approximate
coordinates, label, URL of its website). The map, the archive list and the "1990
to …" wording update automatically.

## 5. Public files: `public/assets/`

- `public/assets/images/` for photos and graphics, `public/assets/documents/`
  for PDFs, `public/assets/downloads/` for downloads.
- **LaTeX author template:** put the zip at the `authorTemplate` path from
  `conference.ts`. Until the file exists, the header **Template** button and the
  home sidebar link to the "LaTeX template" section of the author guidelines;
  once it exists, the next build links the zip directly.
- The **website source zip** (`eurovis-template.zip`, linked in the footer) is
  generated by `npm run build` from `template-files.json`. Never edit or commit
  it.
- Record third-party image and logo rights in `THIRD_PARTY_NOTICES.md`. Never
  put submissions, reviews or personal data under `public/`.

## 6. Styles

- `src/styles/tokens.css`: fonts (`--font-sans`, `--font-display`), reading
  width (`--measure`), page width (`--page`), radius and shadow. Change fonts
  here; if you self-host a font, add its files and licence under
  `public/fonts/`.
- `src/styles/utilities.css`: the colour classes (generated by hand from the
  palette; keep it in sync).
- `src/styles/global.css`: base typography, focus ring, `.date-chip`, and other
  site-wide rules.
- Component styles live inside each `.astro` file and should only use palette
  variables and tokens.
- `template-files.json` lists every file that goes into the downloadable website
  template. When you add or remove a source file, update it.

## 7. The easter egg

Typing `chicken` anywhere (outside form fields) opens a small runner game. Its
title already uses `conference.city`, but the skyline in
`src/components/easter-eggs/ChickenRunner.astro` (the `paris-landmarks` SVG:
Eiffel tower, Arc de Triomphe, Sacré-Cœur, rooftops) is drawn for Paris. Redraw
it for the new host city with simple silhouettes standing on the baseline
(`y = 160`), or remove the landmark paths and keep the rooftops. The game must
stay optional and dismissible, and must never capture typing in forms.

## 8. Deployment

See [deployment.md](deployment.md). The site works at the domain root and under
a repository subpath (`BASE_PATH=/repo-name/`); test the subpath build before
any DNS change.

The site is static, so anything that depends on today's date (the next deadline,
the next date per track, the timeline's Today line and past marks) is computed
when it is built. `.github/workflows/deploy.yml` therefore rebuilds and deploys
every day at 12:15 UTC, just after deadlines close (23:59 AoE is 11:59 UTC).
GitHub pauses scheduled workflows after 60 days without repository activity; if
the site looks stale, check the Actions tab and re-enable the workflow, or run
it by hand with "Run workflow".

## 9. Before you publish

Run the same checks as CI:

```sh
npm run format        # then npm run format:check must pass
npm run lint
npm run check
npm run test:unit
npm run build
npm run test:e2e      # needs: npx playwright install chromium
```

`npm run test:e2e` serves the built site on port **4329** (override with
`PLAYWRIGHT_PORT`), so it does not clash with `npm run dev` on 4321.

Some tests deliberately pin this year's facts. Update them together with the
configuration:

- `tests/unit/theme.test.ts`: palette values and logo paths.
- `tests/unit/brand-assets.test.ts`: favicon structure.
- `tests/unit/conference.test.ts`: dates, venue, repository, socials, related
  links, LaTeX template path.
- `tests/unit/tracks.test.ts`: reference years and which tracks are awards.
- `tests/e2e/site.spec.ts`: visible dates, venue name and labels.

Finally, look at the site at 320 px wide and on a wide screen, use it with the
keyboard only, with JavaScript disabled, and with "reduce motion" turned on.

## 10. Checklist

Setup and identity

- [ ] Create the new repository (or branch) from this template; run
      `npm install` and `npm run dev`.
- [ ] Update every field in `src/data/conference.ts`; leave `startDate` and
      `endDate` unset until confirmed.
- [ ] Replace the placeholder `contact` address and the example organizer in
      `src/content/people/`.
- [ ] Add the edition that just finished to `src/data/archive.ts`.

Brand

- [ ] Map the designer's palette onto the tokens in `src/data/theme.ts` and
      check every contrast pair.
- [ ] Replace the logos in `public/brand/`, set `logo` and `heroLogo` (with
      exact alt text) in `theme.ts`, and redraw `public/favicon.svg`.
- [ ] Update `template-files.json` for added or removed brand files.
- [ ] Redraw or remove the city skyline in the chicken-run easter egg.
- [ ] Update `public/brand/social-card.svg`, re-render the PNG and update
      `socialImage.alt`.

Content

- [ ] Reset owners and `lastReviewed` on every retained guideline and policy.
- [ ] Create tracks and calls as `draft` or `scheduled`; set each track's
      `category`, `editionStatus` and `editionYear`.
- [ ] Add only deadlines confirmed by the responsible chair; keep inherited ones
      as `status: reference` with their real `referenceYear`.
- [ ] Update the venue page (address, OpenStreetMap and Google Maps links, venue
      website) and registration.
- [ ] Review partners: expire old logos, confirm rights, record them in
      `THIRD_PARTY_NOTICES.md`.
- [ ] Put the LaTeX author template at the `authorTemplate` path.

Release

- [ ] Update the tests that pin yearly values (section 9).
- [ ] Run all checks, including `npm run test:e2e`, at the root and under a
      repository subpath.
- [ ] Check 320 px and wide layouts, keyboard-only use, JavaScript disabled and
      reduced motion, including the full-screen mobile menu.
- [ ] Set `SITE_URL` and `BASE_PATH`; test the subpath deployment before any DNS
      change, then configure the custom domain and enforce HTTPS.
- [ ] Confirm the daily deploy runs (Actions tab) once the site is live.
- [ ] After the conference, archive the site while keeping its public routes.
