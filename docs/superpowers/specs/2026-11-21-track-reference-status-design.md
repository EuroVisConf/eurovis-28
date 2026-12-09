# Track Reference Status Design

**Status:** Approved by direct implementation request on 2026-11-21

## Intent

Show the complete latest-known EuroVis participation landscape before the 2028
calls are published, while making it impossible to mistake inherited 2027
details for current requirements.

## Source set

The reference set follows the EuroVis 2027 submissions navigation: Full Papers,
Short Papers, STARs, Posters & Demos, Panels & Tutorials, Workshops, and the
Dirk Bartz Prize.

## Content model

Each track Markdown file owns an `editionStatus` (`current` or `reference`), an
`editionYear`, and a provenance URL. Reference records require their source year
and URL. Every track has a matching structured call record, even when the source
only provided a placeholder and no dates.

Until official EuroVis 2028 calls exist, all seven records are marked
`reference` for 2027. Organizers promote a record by changing the status, year,
provenance, and verified details.

## Interface

A compact text pill appears in the comparison table and track detail sidebar:

- `2028` means confirmed current information.
- `2027` means previous-edition planning context only.

The calls page includes a short two-pill key. The pills themselves stay compact
by showing only the year; adjacent key text, hover text, and accessible labels
explain the status, so meaning is not conveyed by color alone. Existing blue,
orange, paper, ink, and line tokens are reused; no new decorative card treatment
is introduced.

## Constraints

- Keep every track and call as contributor-friendly Markdown.
- Never present historical deadlines or limits as current.
- Preserve no-JavaScript rendering and mobile table access.
- Link every reference record to its official source.
