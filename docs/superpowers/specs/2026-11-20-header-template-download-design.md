# Header Template Download Design

**Status:** Approved 2026-11-20

## Intent

Make the reusable website template impossible to miss without making the
conference header feel like a product landing page. The download is a primary
utility for maintainers and conference organizers, while conference navigation
remains the header's main information architecture.

## Approved treatment

Add one persistent, high-emphasis download link to the masthead after the
desktop navigation and before the mobile menu. It uses a native inline download
SVG plus the short label **Template**, points to
`public/assets/downloads/eurovis-template.zip` through `assetPath`, and retains
the HTML `download` attribute.

The action uses the signal-orange theme color, dark ink text, a firm rectangular
border, and a small offset shadow. It remains visible on mobile beside **Menu**,
with compact spacing rather than becoming icon-only. Existing utility-rail and
footer download links remain as descriptive fallbacks.

## Constraints

- Accessible name: `Download website template (.zip)`.
- Visible label: `Template` with a download icon that is hidden from assistive
  technology.
- Minimum touch target: 44 × 44 CSS pixels.
- Root and GitHub Pages subpath deployments must resolve the archive correctly.
- The link must not trigger the page-loading indicator because it downloads a
  file without navigation.
- At 320px the conference identity, Template action, and Menu must fit without
  horizontal overflow; the location line may remain hidden under the existing
  narrow breakpoint.
- No new dependency or JavaScript behavior.

## Alternatives considered

- Icon-only: rejected because the action would be less understandable and less
  discoverable.
- Put the download inside Menu: rejected because it works against the
  requirement that people cannot miss it.
- Replace a navigation group: rejected because the template is a utility action,
  not conference content navigation.
