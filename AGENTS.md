# Instructions for coding agents

Read `design.md` and the active implementation plan before changing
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
- Product intent: `design.md`

## Invariants

- Never hardcode conference facts in an Astro component when they belong in
  configuration or Markdown.
- Never duplicate deadlines. `calls/*.md` owns them.
- Never publish `draft` entries.
- `scheduled` content needs an expectation and useful next action.
- Reference dates need a source year. The site is standalone: do not link to
  earlier editions' sites as a source (the archive may link to past editions).
- Preserve root and repository-subpath deployment via `pathFor`.
- Essential information must render without JavaScript.
- Easter eggs must remain optional, dismissible, and must never capture normal
  typing, form input, or navigation while closed.
- Visual marks need exact accessible text and may not rely on color alone.
- Colors only through palette utility classes (`bg-`, `text-`, `border-`,
  `fill-`, `stroke-` + token, see `src/styles/utilities.css`) or
  `var(--<token>)` for states; never raw color literals. `primary` = structure,
  `accent` = default accent, `callout` (sand) only for the template download,
  reviewer guidelines and deadlines unless the owner agrees.
- Keep author/reviewer policy changes small and request the responsible owner.
- Preserve user changes and avoid destructive Git operations.
- Never commit the generated template ZIP; `npm run build` regenerates it from
  the reviewed manifest and must not package secrets, dependencies, or output.

## Working loop

Write a failing behavior test, run it, implement the smallest change, then run
the scoped test and the full relevant suite. Before completion run
`npm run check`, `npm run test:unit`, and `npm run build`. For interface
changes, inspect 320px and wide rendering, keyboard navigation,
JavaScript-disabled content, and reduced motion.

Do not push, deploy, alter DNS, or publish a custom domain without the exact
target and user authorization.
