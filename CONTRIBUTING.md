# Contributing to the EuroVis website

Small, focused pull requests are easiest for a volunteer organizing team to
review. State what visitors gain, link the authoritative source, and name the
responsible chair for policy or date changes.

## Content-only changes

Edit the relevant Markdown file. Frontmatter is validated during the build.

```yaml
---
title: Call for Example Contributions
summary: A one-sentence description written for prospective contributors.
state: scheduled
expected: February 2028
nextAction:
  label: Read the author guidelines
  href: /guidelines/authors/
---
```

- Use `draft` for internal work. Drafts never enter production output.
- Use `scheduled` when a public route is useful before its full content exists;
  always provide `expected` and `nextAction`.
- Use `published` only after its owner confirms the content.
- Give every deadline an ISO timestamp with `-12:00` for AoE and an official
  `provenanceUrl`.
- A reference date also needs `referenceYear`; never present it as current.
- Provide useful alt text and record image credit/license.
- Do not place private submission or reviewer information in this repository.

## Policy-sensitive changes

Author guidelines, reviewer guidelines, the code of conduct, accessibility,
privacy, fees, and submission dates require review by their named owner. Update
`lastReviewed` only when that review actually happened.

## Interface and infrastructure changes

Preserve the static HTML fallback, keyboard access, 320px layout, reduced motion,
and deployment under both `/repository/` and `/`. Visualizations must expose the
same exact facts as nearby text or tables.

Before opening a pull request:

```sh
npm run format:check
npm run lint
npm run check
npm run test:unit
npm run build
```

Describe the routes tested and include narrow/wide screenshots for visual changes.

