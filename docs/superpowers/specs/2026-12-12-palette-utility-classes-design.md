# EuroVis 2028 palette and color utility classes

## Intent

Rebrand the site with the designer's EuroVis 2028 (Paris) palette and the
new logos in `public/brand/`, and make color usage hierarchical and visible:
every color on the site comes from a named palette step, applied through
utility classes in markup. One convention for everyone, documented for
volunteers and agents, so consistency no longer depends on remembering hex
values scattered across components.

## Goals

- One palette, defined once in `src/data/theme.ts`, emitted as CSS variables.
- A small, predictable utility class vocabulary (`bg-*`, `text-*`, `border-*`,
  `fill-*`, `stroke-*`) applied in Astro markup.
- A clear role hierarchy:
  - **Primary (blues)** — structure: text, headings, bands, links, lines.
  - **Accent (purples)** — the default accent for "most things": active nav,
    hover, focus ring, pills, markers, decorative highlights.
  - **Callout (sands)** — reserved for the few items that must stand out:
    template download, reviewer guidelines, deadlines.
- No hardcoded colors anywhere outside `theme.ts` and the logo files,
  enforced by a unit test.
- New logos in the header; favicon recolored to the palette.
- `AGENTS.md`, `design.md`, and `docs/new-year-checklist.md` describe the
  convention.

## Non-goals

- Dark mode.
- Utilities for spacing, typography, or layout (colors only).
- Redesigning layouts or components beyond color and logo.

## Anti-goals

- Sand creeping into routine UI: if everything is a callout, nothing is.
- Contrast regressions: every text/background pair used must meet WCAG AA.
- Color as the only signal (existing invariant): callouts keep their text
  labels, icons, or borders.

## Constraints

- `theme.ts` is the authoritative source of brand roles (AGENTS.md).
- Root and repository-subpath deployment, no-JS rendering, and reduced motion
  are unaffected but must be rechecked at 320px and wide.
- Measured contrast on white: primary-900 17.5, primary-700 12.7,
  primary-500 5.7, accent-700 4.7, callout-700 5.5; primary-300 2.4,
  accent-400 2.6, callout-400 1.6 (the last three are only for dark
  backgrounds, large decoration, or as backgrounds under dark text).
  callout-700 on callout-100 is 4.3 — not allowed for small text.

## Approaches considered

- **A. Two-tier CSS variables only** (palette vars → semantic role vars,
  components keep scoped styles). Smallest change, but repeated patterns
  stay copy-pasted and color choices stay hidden in component CSS.
- **B. Color utility classes in markup** — **chosen.** Colors are visible
  where they are used; one vocabulary to learn; documented as a project
  convention. Costs more markup churn now.
- **C. Variables plus a few role classes** (`.callout-important` …). Fewer
  classes to learn, but less explicit than B.

Picked B: the team accepts the learning cost in exchange for visible,
consistent color usage, and will document it.

## Design

### Palette (in `theme.ts`)

Tier names describe the role, not the hue, so next year's rebrand changes
values in `theme.ts` and nothing in markup (*my call — see below*).

| Token          | Hex       | Designer name |
|----------------|-----------|---------------|
| primary-900    | `#111b20` | blue-900      |
| primary-700    | `#223540` | blue-700      |
| primary-500    | `#436b80` | blue-500      |
| primary-300    | `#7fafca` | blue-300      |
| primary-100    | `#b1cfdf` | blue-100      |
| accent-700     | `#806e89` | purple-700    |
| accent-400     | `#b396be` | purple-400    |
| accent-100     | `#d8d0dd` | purple-100    |
| callout-700    | `#77674b` | sand-700      |
| callout-400    | `#e8cb91` | sand-400      |
| callout-100    | `#eae4d7` | sand-100      |
| paper          | `#ffffff` | —             |

Plus one derived step, `primary-50`, a light blue tint for subtle panels
(computed from primary-100 and white; the designer's palette has no light
panel color and primary-100 is too saturated for large areas). *My call.*

`themeCss()` emits `--primary-700: #223540;` etc. on `<html>`. The old
`--color-*` variables are removed after migration.

### Utility classes (`src/styles/utilities.css`, global)

For each token `T`: `.bg-T`, `.text-T`, `.border-T`, `.fill-T`, `.stroke-T`,
all reading `var(--T)`. Hand-written (≈60 short rules) so volunteers can read
it; a unit test checks that every palette token has all five utilities and
that no utility references an unknown token.

Interaction states that markup classes cannot express (hover, focus,
`::before`, the active nav underline) live in component CSS but may only use
palette variables (`var(--accent-700)`), never literals. The focus ring is
global: `3px solid var(--accent-700)`.

### Role mapping

- Body text `text-primary-900` on `bg-paper`; secondary text
  `text-primary-500`; lines/borders `border-primary-100`.
- Links `text-primary-500`, hover `accent-700`.
- Header `bg-paper`; active nav underline and pills `accent-700`.
- Hero band `bg-primary-700 text-paper`, eyebrow/location `text-primary-100`
  (replaces `#d7edf2`), highlights `accent-400`.
- Footer and muted panels `bg-primary-50`.
- Visualizations (archive map, Paris field, deadline explorer markers):
  water/land tints from `primary-50`/`primary-100`, markers `accent-700`,
  "next deadline" marker `callout-400` with a dark outline.
- **Callouts (sand only here):**
  - Template download button (header and utility rail):
    `bg-callout-400 text-primary-900`, hover `callout-700` border.
  - Reviewer guidelines block on `/review`:
    `bg-callout-100 border-callout-700 text-primary-900`, left rule.
  - Deadlines (`DeadlineList`, `DeadlineExplorer`, important dates,
    call pages): `bg-callout-100` rows with `border-callout-700` rule;
    text stays `primary-900`.
- Status pills and `ContentStateNotice` use accent, not sand.

### Logos

- Header: `eurovis28logo_mini.svg` (EuroVis Paris mark without the river
  dashes), alt text "EuroVis 2028 Paris". The logo slot becomes
  width-auto with a fixed height. *My call.*
- `eurovis28logo_white*.svg` and `eurovis28logo_extended.svg` stay
  available for later use; not placed in this change. *My call.*
- Favicon: regenerated as a very simple version of the logo mark (the full
  logos are unreadable at 16px). A 64×64 rounded `primary-700` square with a
  simplified white Eiffel tower (the "I" of EUROVIS, from the logo SVG,
  reduced to a few straight segments and the arch) and an arc of three
  `accent-400` stars above it. Exact `<title>` "EuroVis 2028 Paris".
  Must stay legible at 16px; the brand test is rewritten for the new mark.
- Old `logo.svg` and `favicon.svg` are already deleted in the working tree.

### Enforcement and docs

- Unit test: scan `src/**/*.{astro,css,ts}` for hex / `rgb()` / named color
  literals outside `theme.ts`; fails with file and line.
  The ChickenRunner easter egg's illustration colors are mapped to the
  palette too; if one cannot be (e.g. the comb red), it is the only
  allowed exception, marked inline `/* palette-exempt: illustration */`
  and allowlisted by the test. *My call.*
- `AGENTS.md`: new invariant — "Colors only through palette utilities or
  palette variables; sand (callout) only for template download, reviewer
  guidelines, and deadlines unless the owner agrees."
- `design.md`: a short Color section with the tier table and role mapping.
- `docs/new-year-checklist.md`: rebrand = edit palette values in
  `theme.ts`, replace logos, run tests.

## Left to the builder

- Exact utility placement per element while preserving current visual
  structure.
- Which existing scoped rules become markup utilities vs. palette-var state
  rules, within the convention above.
- The `primary-50` mix ratio (aim for a barely-there tint, ~35% primary-100).
