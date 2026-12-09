# Community, Archive, and Mobile Navigation Design

**Status:** Approved direction; implementation approval pending

## Intent

Make the conference site easier to navigate on small screens, give community
policy the prominence it deserves, preserve EuroVis history as an accessible
visualization, and provide an maintainable home for partner and sponsor
recognition. The result should feel like a compact academic conference
portal—not a product page—and remain useful before all yearly content is
confirmed.

## Goals

- Replace the cramped mobile dropdown with a full-screen navigation experience
  while leaving desktop navigation unchanged.
- Emphasize Reviewer Guidelines and Code of Conduct in a dedicated footer area.
- Remove the template ZIP link from the footer; the new masthead button is the
  single primary download action, with the utility rail retained as a
  descriptive fallback.
- Preserve previous EuroVis editions in an About-owned archive route with a
  responsive geographic visualization and accessible chronological list.
- Add a homepage Partners & Sponsors band that renders confirmed supporters or
  an honest unfinished state.
- Keep archive and partner content straightforward for future volunteer teams to
  update.

## Non-goals

- No map tiles, geocoding service, analytics, cookies, or runtime third-party
  requests.
- No sponsor carousel, animated logo wall, or paid-tier visual effects.
- No desktop navigation redesign.
- No attempt to reproduce historical websites locally; archive records link to
  the best available durable URL.

## Approved approach

### 1. Full-screen native mobile menu

Retain the existing semantic `<details>` control so the complete menu works
without JavaScript. Below the desktop breakpoint, the opened navigation becomes
a fixed, full-viewport sheet with:

- a compact EuroVis identity and a clearly labelled Close control;
- navigation groups in one readable vertical flow, with their child destinations
  arranged in two columns where space permits and one column at narrow widths;
- Reviewer Guidelines and Code of Conduct visible in their existing groups;
- the header Template action left outside the menu so it remains a persistent
  utility;
- safe-area padding, internal scrolling, 44px targets, and no horizontal
  overflow at 320px.

The current script progressively enhances this baseline: lock background
scrolling, move focus into the opened menu, contain Tab focus across the open
sheet plus the still-visible Template action, close on Escape or destination
activation, restore focus to Menu, and remove the lock on resize back to desktop
without moving focus to a hidden control. The desktop `<nav>` and dropdown
behavior remain unchanged. In the no-JavaScript state, `:has(.mobile-nav[open])`
hides the obscured main/footer from visibility and keyboard focus while leaving
the shared masthead utilities and sheet available.

### 2. Community-first footer

Replace the generic Useful links column with a visually distinct **Community
standards** block containing two strongly labelled links:

- Reviewer Guidelines — “How to write fair, useful reviews.”
- Code of Conduct — “The behavior and reporting standard for everyone.”

Contact remains a quieter utility link. Remove
`Download website template (.zip)` from the footer. The chicken discovery mark
and no-tracking note remain.

### 3. Previous editions archive

Create `/about/archive/` and add **Previous editions** to the About navigation
and About section index. The official EuroVis 2027 archive is the provenance
source for editions from 1990–2026; add Stuttgart 2027 as the most recent
completed edition for the 2028 template.

Store editions in `src/data/archive.ts` as typed records:

```ts
interface ConferenceEdition {
  year: number;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  label: string;
  url?: string;
  archived?: boolean;
  note?: string;
}
```

Records cover the complete 38-edition run from 1990 through Stuttgart 2027, are
unique by year, sorted newest first for reading, and include the historical
series names (EuroVis, VisSym, or EG ViSC). Preserve the source's combined
**Eurographics & EuroVis 2020** label and use `note` to distinguish host
attribution from a virtual or changed physical venue. URLs may be absent where
the source lists no surviving site; archived URLs are labelled rather than
disguised as current sites. Approximate city-centre coordinates are recorded
with coordinate provenance comments, and spelling variants such as
Norrkoping/Norrköping normalize to one host key.

The page opens with a responsive inline SVG titled **EuroVis across Europe**. It
is a deliberately schematic geographic visualization: a quiet longitude/latitude
field, a simplified Europe silhouette, and city markers positioned from the
edition coordinates with a small dependency-free projection helper. Repeated
host cities share one marker whose accessible label lists every hosted year.
Selecting a marker moves to the relevant edition group in the list. A visible
legend distinguishes single and repeat hosts without relying on color alone.

Below the map, a compact chronological archive is the authoritative accessible
view. It groups records by decade, exposes year/city/country/series, clearly
identifies external and archived links, and remains fully useful without SVG or
JavaScript. Each record has a stable `edition-YYYY` anchor; repeat-city map
markers target the newest edition and list/cross-link every other hosted year.
On mobile the map uses the full viewport width, large marker hit areas, and the
list becomes a single-column sequence.

The simplified silhouette is maintained as repo-native SVG path data rather than
a map dependency or remote tile layer. It is explicitly labelled schematic so
geographic precision is not implied.

### 4. Partners and sponsors

Add a `partners` Astro content collection with one Markdown file per
organization. Frontmatter includes:

```yaml
name: Example organization
tier: partner # partner | platinum | gold | silver | supporter
website: https://example.org
logo: /assets/images/partners/example.svg # optional
logoAlt: Example organization # required when logo is present
state: draft # draft | scheduled | published
order: 10
# scheduled records also require expected and nextAction
```

The homepage band appears after the main conference stream, near the bottom.
Only `published` records render in either development or production; do not use
`visibleEntries` because it admits scheduled entries and development drafts.
Ship one draft Markdown record as an editing reference and use isolated test
data for the populated view. Published entries are grouped by tier in a
restrained, non-ranked visual system: partner/platinum marks may be larger, but
all logos receive equivalent whitespace, monochrome-safe presentation, lazy
loading, explicit dimensions, and text fallback. When there are no published
entries, render a bordered placeholder stating that partners and sponsors will
be announced; never show draft sample names publicly.

Add `public/assets/images/partners/README.md` with logo format, rights,
contrast, and naming guidance. Partner marks remain subject to their owners’
terms and must be recorded in `THIRD_PARTY_NOTICES.md`.

## Visual language

- **Research blue `#123f66`:** navigation structure, map field, primary
  headings.
- **Signal orange `#e56b2f`:** selected map marks and policy emphasis.
- **Pale blue `#eef3f5`:** panels and unfinished sponsor state.
- **Ink `#202a32`:** borders and text.
- Typography remains the established Avenir/Segoe interface stack and
  Iowan/Palatino editorial stack.
- Spend visual emphasis on the map and the two footer policy links. Sponsor
  presentation stays quiet and orderly.

## Responsive outline

```text
Desktop About archive              Mobile navigation
┌──────── map ─────────────┐       ┌──────────────────────┐
│ Europe field   ● ● ◎     │       │ EuroVis 2028  Close │
│      ●    ● ●      ●     │       ├──────────────────────┤
└──────────────────────────┘       │ Attend               │
1990s  year · city · series         │ Registration  Venue  │
2000s  year · city · series         │ Submit               │
2010s  year · city · series         │ Calls     Guidelines │
2020s  year · city · series         │ Review               │
                                    │ Reviewer guidelines  │
Homepage bottom                     │ Program              │
┌ Partners & sponsors ─────┐       │ About                │
│ confirmed marks or a     │       └──────────────────────┘
│ useful pending message   │
└──────────────────────────┘
```

## Accessibility and resilience

- Essential navigation, the complete archive list, policy links, and sponsor
  names work without JavaScript.
- Full-screen menu enhancements restore focus and never leave the page
  scroll-locked.
- SVG markers are keyboard reachable links with unique labels; the list is not
  hidden from assistive technology.
- Hover is never the only way to reveal a year or destination.
- External archive links identify archived copies in visible text.
- Reduced motion introduces no special case because the menu and map use no
  continuous animation.

## Testing and annual maintenance

- Unit tests validate archive year uniqueness, descending order, coordinate
  bounds, URL validity, repeat-city grouping, and map projection bounds.
- Content-schema tests validate partner logo/alt coupling, supported tiers, and
  draft filtering.
- Browser tests cover mobile full-screen geometry at 320px,
  Menu/Close/Escape/focus restoration, no-JavaScript navigation, archive
  marker/list links, footer policy visibility, sponsor empty/published states,
  and absence of the footer ZIP link.
- All internal routes and fragments use `pathFor`; partner logo paths use
  `assetPath`. Root and repository-subpath builds verify both.
- If local port binding remains unavailable, keep Playwright interaction tests
  active for CI and report geometry/focus behavior as locally unverified rather
  than weakening them.
- The new route, data, collection examples, assets guidance, tests, spec, and
  plan are added to `template-files.json`.
- Each yearly rollover moves the newly completed conference into `archive.ts`,
  then updates the current year and venue independently.

## Alternatives considered

- **Leaflet with tile maps:** rejected because it adds JavaScript, remote
  tile/privacy concerns, offline failure, and visual weight.
- **Dialog-only mobile menu:** rejected because it makes primary navigation
  dependent on JavaScript.
- **Text-only archive:** retained as the accessibility foundation but rejected
  as the sole presentation because conference history benefits from a geographic
  visual overview.
- **Single sponsor data file:** rejected in favor of one Markdown record per
  organization so logo and state changes remain small, reviewable contributions.
