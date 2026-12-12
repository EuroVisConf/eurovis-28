# Development

## Requirements

- Node.js 24 (the version CI uses) and npm.
- For end-to-end tests: a Playwright browser, installed once with
  `npx playwright install chromium`.

## Run the site locally

```sh
npm install
npm run dev        # http://localhost:4321, live reload, includes draft content
```

To see exactly what will be published (drafts excluded):

```sh
npm run build      # writes dist/ and regenerates the website-source zip
npm run preview    # serves dist/
```

To check the repository-subpath deployment locally:

```sh
SITE_URL=https://example.github.io BASE_PATH=/eurovis-test/ npm run build
node scripts/check-generated-links.mjs dist /eurovis-test/
```

## Scripts

| Command                    | Does                                                                              |
| -------------------------- | --------------------------------------------------------------------------------- |
| `npm run dev`              | Development server with drafts                                                    |
| `npm run build`            | Production build; runs `package:template` first                                   |
| `npm run preview`          | Serve the production build                                                        |
| `npm run check`            | Astro/TypeScript and content-schema checks                                        |
| `npm run validate:content` | Sync content collections                                                          |
| `npm run test:unit`        | Vitest unit tests                                                                 |
| `npm run test:e2e`         | Playwright tests; serves the build on port 4329 (`PLAYWRIGHT_PORT`)               |
| `npm run lint`             | ESLint and Markdown lint                                                          |
| `npm run format`           | Format everything with Prettier                                                   |
| `npm run format:check`     | Fail if anything is unformatted (what CI runs)                                    |
| `npm run package:template` | Rebuild `public/assets/downloads/eurovis-template.zip` from `template-files.json` |

Run `npm run build` before `npm run test:e2e`; the tests use the built site.

## Working conventions

- **Facts in configuration.** Yearly facts go in `src/data/conference.ts`,
  colours and logos in `src/data/theme.ts`, content in Markdown. A unit test
  rejects the city or year in components.
- **Colours through the palette.** Use the utility classes (`bg-primary-700`,
  `text-accent-700`, …) in markup and `var(--token)` in component CSS. Raw
  colour values fail a unit test.
- **Paths through `pathFor`.** Never hardcode `/something/` in a component; use
  `pathFor('/something/')` so subpath deployments work. Markdown must not use
  root-relative links.
- **No JavaScript required for content.** Scripts may enhance, never gate,
  information.
- **Accessibility.** Exact accessible names, visible focus, 44 px touch targets,
  4.5:1 text contrast, reduced-motion support, no colour-only meaning.
- **Tests first.** Add or change a test that fails, make it pass, then run the
  full checks below.
- **Template manifest.** When you add or remove a source file, update
  `template-files.json` so the downloadable website zip stays complete.

## Adding things

- **A content page** (like venue): add `src/content/pages/<id>.md`; it is served
  at `/<id>/`. Link it from `src/data/navigation.ts` if it belongs in the menu.
- **A track or call:** add `src/content/tracks/<id>.md` and
  `src/content/calls/<id>.md`; each must point at the other (`call:` /
  `track:`). Set `category: award` for prizes and awards.
- **A component:** put it in the matching folder under `src/components/`, keep
  logic in `src/lib/` with a unit test, and use palette utilities for colour.
- **A colour token:** add it to `palette` in `theme.ts` and its five classes to
  `src/styles/utilities.css`; check contrast.

## Before opening a pull request

```sh
npm run format && npm run format:check
npm run lint
npm run check
npm run test:unit
npm run build
npm run test:e2e
```

For visual changes, look at 320 px and a wide window, try keyboard-only use,
JavaScript disabled, and the operating system's "reduce motion" setting, and
attach narrow and wide screenshots to the pull request.

## Troubleshooting

- **`test:e2e` times out waiting for the web server:** another process may hold
  the port. Tests use 4329 by default; set `PLAYWRIGHT_PORT` to another free
  port. The preview runs with `--ignore-lock` so a stale or background Astro
  preview does not block it.
- **`format:check` fails but `format` changes nothing:** the fix is formatted
  locally but not committed. Commit the formatted files.
- **A page shows an old "next deadline":** the site is static; the daily deploy
  refreshes date-dependent output (see [ci-cd.md](ci-cd.md)). Run the deploy
  workflow by hand if needed.
