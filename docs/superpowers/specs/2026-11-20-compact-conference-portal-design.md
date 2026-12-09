# Compact EuroVis conference portal redesign

**Status:** Approved  
**Date:** 2026-11-20

## Intent

Replace the current product-launch visual language with a compact academic
conference portal. Visitors should encounter conference identity, location,
dates, current deadlines, and the routes for attending or contributing before
promotional prose. The interface should feel authored for a visualization
research community and remain straightforward for yearly volunteer teams to
maintain.

## Goals

- Make the page substantially denser without making it cramped on mobile.
- Combine the practical conference hierarchy of IEEE VIS with the memorable
  annual identity and prominent date information of CHI.
- Replace oversized slogans, repeated cards, shadows, and CTA clusters with
  editorial columns, lists, rules, and clear text links.
- Keep all visual identity and conference facts configurable.
- Make the reusable source template directly downloadable as a ZIP.
- Preserve accessible HTML, responsive behavior, content states, loading
  affordances, the 404 page, and the hidden chicken.

## Non-goals

- Reproducing either reference site pixel-for-pixel.
- Adding a CMS, registration flow, submission system, or JavaScript framework.
- Turning the site into a newspaper pastiche or an institutional document dump.
- Putting the template download ahead of attendee, author, or reviewer tasks.

## Anti-goals

- A full viewport marketing hero with a slogan and two prominent buttons.
- Repeated rounded cards or identical boxed modules for unrelated information.
- Decorative charts that do not communicate conference information.
- A ZIP containing dependencies, build output, repository metadata, private
  files, or the ZIP itself.

## Approaches considered

1. **CHI-led annual campaign.** Bright and expressive, with artwork and deadline
   prominence. Memorable but more expensive to re-theme each year.
2. **IEEE-led institutional portal.** Compact and highly legible, with strong
   practical navigation. Durable but at risk of feeling generic.
3. **Academic editorial hybrid — selected.** A compact institutional skeleton
   with one yearly visualization motif, an explicit date rail, and editorial
   content hierarchy. This balances yearly character with maintainability.

## Visual system

### Color

- **Research blue** `#123F66`: masthead, rules, primary links.
- **Signal orange** `#E56B2F`: the next actionable deadline and focused marks.
- **Plot cyan** `#58B8C7`: secondary data marks and annual visualization motif.
- **Graphite** `#202A32`: body text.
- **Paper** `#FFFFFF`: primary background.
- **Mist** `#EEF3F5`: quiet grouping and scheduled-content surfaces.

Colors remain mapped through `src/data/theme.ts`; components consume semantic
tokens rather than literal yearly values. Color never carries status alone.

### Typography

Use a compact humanist sans-serif stack for navigation and interface text, with
a restrained scholarly serif stack for article titles and longer conference
writing. System fallbacks remain first-class so the template works before a
yearly team selects or licenses fonts. Headings use sentence case, modest scale,
and tight but not compressed spacing. Body lines remain below roughly 75
characters.

The default stacks are `Avenir Next, Avenir, Segoe UI, sans-serif` for interface
text and `Iowan Old Style, Palatino Linotype, Book Antiqua, Georgia, serif` for
editorial headings and feature text.

### Layout

Content is left-aligned on a shared grid. Desktop pages use a narrow utility
rail plus a wider reading column where the content benefits from it; mobile
collapses into one ordered stream.

```text
┌─────────────────────────────────────────────────────────────────────┐
│ EuroVis 2028 · Paris         Attend Submit Review Program About     │
├─────────────────────────────────────────────────────────────────────┤
│ Dates to be announced        EUROVIS 2028                           │
│ Paris, France                visualization research & community    │
│ [small generated plot]       [concise welcome / current status]     │
├───────────────────────┬─────────────────────────────────────────────┤
│ Next deadline         │ Important dates / current announcements     │
│ Template download     │ Calls, venue, program and community news    │
└───────────────────────┴─────────────────────────────────────────────┘
```

Internal landing pages use compact page headers followed immediately by their
index or content. The deadline and program visualizations keep their exact
textual alternatives and gain the same grid, type, and rule system.

### Distinctive element

The single expressive device is a configurable “visual field” assembled from
plot marks, axes, contours, and a restrained line derived from the bends and
crossings of the Seine. It evokes visualization practice and Parisian
cartography without pretending to show data. The Paris character comes from
elegant type proportion, deep blue with mineral cyan and orange, fine map-like
rules, and generous civic-poster spacing—not landmark clip-art, tricolour
clichés, or faux-luxury styling. It occupies a bounded portion of the masthead
and may change with each yearly theme. There are no gradients, floating blobs,
or repeated animated entrances.

## Provisional 2028 identity

The starter instance is updated from 2027 Stuttgart to **EuroVis 2028, Paris,
France**, with timezone `Europe/Paris` and provisional venue display “Paris,
France.” Conference dates become optional configuration fields and the public
fallback is “Dates to be announced.” Exact venue, registration timing, program
timing, contacts, deadlines, and calls remain scheduled or explicitly marked as
planning references until authoritative 2028 information is supplied. No 2027
deadline may be presented as a 2028 deadline.

During migration, every call becomes `scheduled`. Retained 2027 milestones
become `reference` deadlines with `referenceYear: 2027`; the homepage and track
availability logic must ignore reference dates when selecting a current or next
deadline. Published 2028 deadlines can be introduced only from an authoritative
source.

The primary logo is a simple, accessible **EuroVis** wordmark for now. It must
not contain the year or render a leading character that can be read as
“IEuroVis.” The year and host city are separate live text so yearly teams never
need to edit the core wordmark. The SVG has an accurate `viewBox`, no embedded
raster image, and works in single color.

The masthead reserves a stable logo slot directly beside the conference-name
text. `theme.logo` may point to a yearly SVG or be unset. When unset or marked
as a placeholder, the slot renders a deliberate outlined placeholder labelled
“Conference logo” rather than a broken image. The slot is square, does not
cause layout shift when replaced, and becomes smaller—but remains beside the
name—on narrow screens. The provisional asset is a minimal EuroVis mark; the
adjacent live text still supplies “EuroVis 2028” and “Paris, France.”

## Navigation and homepage

The sticky product-style header becomes a compact two-level conference
masthead. The logo, year, location/date line, and audience navigation remain
visible and keyboard operable. On narrow screens the same content becomes a
single disclosure rather than a horizontally scrolling menu.

The homepage leads with facts rather than a sales proposition. Its first screen
contains conference name, location, dates, concise welcome text, next deadline,
and links to current conference tasks. Important dates and latest news follow as
plain structured lists. Calls appear as a comparison/list, not a stack of
feature cards.

## Public assets and template download

`public/` is the authoritative browser-served asset root:

```text
public/
├── assets/
│   ├── downloads/
│   │   └── eurovis-template.zip
│   ├── images/
│   └── documents/
├── brand/
├── favicon.svg
└── robots.txt
```

A checked-in `template-files.json` manifest is the archive source of truth; it
does not depend on a Git index. A deterministic Node packaging script creates
the ZIP before every `npm run build`, including CI and deployment builds. The
binary is generated at `public/assets/downloads/eurovis-template.zip` and is not
committed. The script excludes `.git`, `.astro`, `.superpowers`, `node_modules`,
`dist`, test artifacts, environment files, and
`public/assets/downloads/*.zip`. The archive contains a top-level
`eurovis-template/` directory and is validated for required files and forbidden
paths before deployment.

The download is exposed as a quiet utility link labelled **Download website
template (.zip)** in the homepage utility rail and footer. It uses the HTML
`download` attribute and a base-safe asset URL. Archive size is intentionally
omitted so generated filesystem metadata does not enter page content. README
documentation explains that the normal build regenerates it. The empty images
and documents directories contain short README files so their purpose survives
Git checkout.

## Responsiveness and accessibility

- The 320px layout preserves conference facts before artwork.
- Navigation, download, filters, and disclosures remain keyboard accessible.
- Focus indicators use the signal color with sufficient contrast.
- The visual field is decorative and hidden from assistive technology; factual
  dates remain text.
- Reduced-motion mode disables the chicken walk and any masthead motion.
- Empty and scheduled states keep their expected date and next action.

## Verification

- Unit tests cover asset-path generation and archive inclusion/exclusion rules.
- Production builds are checked at `/` and a GitHub Pages subpath.
- Generated-link validation checks the ZIP URL, canonical paths, and fragments.
- Browser tests cover desktop and 320px navigation, the template download link,
  keyboard use, the 404 route, and serious accessibility violations.
- Visual QA compares the homepage, a call, guidelines, timeline, program empty
  state, and 404 at narrow and wide viewports.

## Builder calls

- Reuse the current Astro/content architecture; this is a visual and packaging
  redesign, not a content-model rewrite.
- Use CSS and repo-native SVG for the visual field rather than a raster asset.
- Keep the chicken discoverable by the existing typed shortcut and plot mark,
  but adapt its colors and placement to the new footer.
