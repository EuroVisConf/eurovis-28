# Detach from the 2027 site (standalone EuroVis 2028)

## Intent

The site is the current source of truth. Keep inherited 2027 dates and formats
where no 2028 value exists yet (they help planning until the official CFP), but
stop linking out to the 2027 site as their "source".

## Goals

- Keep the published/reference distinction: `status: reference` +
  `referenceYear` on deadlines, `editionStatus`/`editionYear` on tracks, and the
  "Planning reference from 2027" labels and pills.
- Remove `provenanceUrl` from the content contracts, all content, and all
  rendered "Source" / "View source ↗" links.
- Replace `nextAction` links that point to `eurovis27.github.io` with internal
  pages (the track's call page or `/submit/important-dates/`).
- Reword copy that says references are "linked to their source" (important dates
  page, track/call notices).

## Non-goals

- Changing any dates or limits.
- Program sample sessions (2027-dated placeholders) — untouched.

## Approaches

- **Drop the field** — chosen. One less thing for volunteers to fill in; the
  site itself is the source.
- Make `provenanceUrl` optional and hide it — keeps dead data around and invites
  re-adding links. Rejected.

## Design

- `src/content.config.ts`: remove `provenanceUrl` from `deadline` and
  `trackFields`; keep the referenceYear rules.
- Content: strip `provenanceUrl` from 7 calls and 7 tracks; fix `nextAction`
  hrefs pointing at eurovis27.
- Components: remove source links from `DeadlineList`, `DeadlineExplorer`,
  `tracks/[id]`, `calls/[id]`; keep reference labels.
- Archive: keep all past events incl. Stuttgart 2027 as history; remove the
  "EuroVis 2027 previous events" credit link and "for this 2028 template"
  wording in `about/archive.astro` and the `archive.ts` comment. _My call._
- `AGENTS.md`: invariant becomes "Reference dates need a source year"
  (provenance links dropped). Update `design.md` and `docs/content-guide.md`
  where they mention provenance.
- Tests: update/remove provenance assertions; add a test that no content or
  source file links to `eurovis27`.
