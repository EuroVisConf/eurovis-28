# EuroVis conference website template

A content-first Astro template for a yearly visualization conference. It ships
with goal-oriented navigation, structured Markdown collections, an interactive
deadline overview, accessible unfinished states, and GitHub Pages workflows.

## Run it

Use Node 24 and npm.

```sh
npm install
npm run dev
```

Open <http://localhost:4321>. The development server includes draft content so
maintainers can test a sample program; production builds omit drafts.

```sh
npm run build
npm run preview
```

The normal production build first creates
`public/assets/downloads/eurovis-template.zip`. The ZIP contains the reusable
source template selected by `template-files.json`; it excludes dependencies,
build output, environment files, Git metadata, and itself. Regenerate it alone
with `npm run package:template`.

## Start a new conference year

Follow [the yearly update guide](docs/yearly-update-guide.md) for colours,
logos, content, assets and styles. In short:

1. Update `src/data/conference.ts`.
2. Replace the logos in `public/brand/` and `public/favicon.svg`, then update
   the palette and `logo` in `src/data/theme.ts`.
3. Review every file under `src/content/`; do not carry dates or policy forward
   without a named owner.
4. Keep new content `draft` until internally reviewable, `scheduled` when the
   public needs a useful placeholder, and `published` only when authoritative.
5. Tick off the checklist at the end of the guide. All documentation is indexed
   in [docs/README.md](docs/README.md).

## Content map

| Content          | Location                  | Owns                                          |
| ---------------- | ------------------------- | --------------------------------------------- |
| Tracks           | `src/content/tracks/`     | scope, format, review model                   |
| Calls            | `src/content/calls/`      | call text and all deadlines                   |
| Guidelines       | `src/content/guidelines/` | author/reviewer policy                        |
| News             | `src/content/news/`       | dated announcements                           |
| Partners         | `src/content/partners/`   | supporter tier, link, logo, publication state |
| Program          | `src/content/program/`    | sessions and contributions                    |
| Workshops/events | `src/content/events/`     | event status and details                      |
| General pages    | `src/content/pages/`      | venue, registration, conduct                  |

Browser-served assets live under `public/assets/`: use `images/` for credited
editorial images, `documents/` for public PDFs, and `downloads/` for generated
or maintained downloads. Brand marks remain in `public/brand/`.

The tiny footer plot mark (or typing `chicken` outside an editable control)
reveals an optional keyboard-and-touch runner. It is a nonessential easter egg:
conference information and navigation never depend on it.

Previous editions live in `src/data/archive.ts`; after each conference, add the
completed year with a durable site link and approximate city-centre coordinates.
Partner marks belong in `public/assets/images/partners/` and render only when
their Markdown record is explicitly `published`.

Deadlines exist only in call frontmatter. The call page, deadline list,
home-page status, and timeline all query that same record.

See [CONTRIBUTING.md](CONTRIBUTING.md) for editorial examples,
[AGENTS.md](AGENTS.md) for coding-agent rules, and
[docs/deployment.md](docs/deployment.md) for GitHub Pages and custom domains.

## License

The software is GPL-3.0-or-later. Conference logos, photographs, fonts, paper
templates, and other third-party assets keep their own terms; record them in
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
