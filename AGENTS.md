# Instructions for coding agents

Read `docs/design-2028.md` and `docs/website-structure.md` before changing
architecture. This is a yearly conference template: optimize for safe volunteer
maintenance and clear public information, not clever abstractions.

## Authoritative sources

- Conference identity: `src/data/conference.ts`
- Theme, palette and brand roles: `src/data/theme.ts`, `public/brand/`,
  `public/favicon.svg`; color utilities: `src/styles/utilities.css`
- Public browser assets: `public/assets/`
- Downloadable template contents: `template-files.json`
- Navigation: `src/data/navigation.ts`
- Content: Markdown under `src/content/`
- Content contracts: `src/content.config.ts`
- Product intent: `docs/design-2028.md`; documentation index: `docs/README.md`
- Yearly handover for chairs: `docs/yearly-update-guide.md` (keep it in step
  with configuration, palette and content-contract changes)

## Invariants

- Never hardcode conference facts in an Astro component when they belong in
  configuration or Markdown. `tests/unit/no-hardcoded-facts.test.ts` scans
  pages, components, layouts, lib and navigation for the city and years.
- Never duplicate deadlines. `calls/*.md` owns them.
- Never publish `draft` entries.
- `scheduled` content needs an expectation and useful next action.
- Reference dates need a source year. The site is standalone: do not link to
  earlier editions' sites as a source (the archive may link to past editions).
- Preserve root and repository-subpath deployment via `pathFor`. Markdown must
  not contain root-relative links (they bypass `pathFor`).
- Essential information must render without JavaScript.
- Easter eggs must remain optional, dismissible, and must never capture normal
  typing, form input, or navigation while closed.
- Visual marks need exact accessible text and may not rely on color alone.
- Colors only through palette utility classes (`bg-`, `text-`, `border-`,
  `fill-`, `stroke-` + token, see `src/styles/utilities.css`) or
  `var(--<token>)` for states; never raw color literals. `primary` = structure,
  `accent` = default accent, `callout` (sand) only for the LaTeX author
  template, reviewer guidelines and deadlines unless the owner agrees. When a
  utility sets a border colour, set only border width and style in CSS.
- Tracks carry `category` (`track` or `award`); group official tracks before
  awards and nominations wherever tracks are listed.
- Keep `<summary>` elements at their default display: `flex` or `grid` can drop
  the native disclosure role.
- Keep author/reviewer policy changes small and request the responsible owner.
- Preserve user changes and avoid destructive Git operations.
- Never commit the generated template ZIP; `npm run build` regenerates it from
  the reviewed manifest and must not package secrets, dependencies, or output.

## Working loop

Write a failing behavior test, run it, implement the smallest change, then run
the scoped test and the full relevant suite. Before completion run
`npm run format:check`, `npm run lint`, `npm run check`, `npm run test:unit`,
`npm run build` and `npm run test:e2e` (Playwright serves the build on port 4329
with `--ignore-lock`; override with `PLAYWRIGHT_PORT`). For interface changes,
inspect 320px and wide rendering, keyboard navigation, JavaScript-disabled
content, and reduced motion. When you add or remove a source file, update
`template-files.json`.

Do not push, deploy, alter DNS, or publish a custom domain without the exact
target and user authorization.
