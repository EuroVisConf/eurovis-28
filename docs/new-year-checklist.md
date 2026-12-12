# New conference year checklist

Details for each step are in [the yearly update guide](yearly-update-guide.md).

- Add the newly completed edition to `src/data/archive.ts` with link and
  coordinates.
- Review every partner record; expire old marks and confirm logo rights.
- Test the full-screen menu at 320px with keyboard, touch, and JavaScript
  disabled.
- Confirm Reviewer Guidelines and Code of Conduct remain prominent and owned.
- Create the yearly repository from the template.
- Change year, city, country, provisional venue, timezone, contacts, and URLs.
- Leave `startDate` and `endDate` unset until confirmed; the configured fallback
  must explain that dates are not announced.
- Replace the logos in `public/brand/` and `public/favicon.svg`, or enable the
  deliberate placeholder state in `src/data/theme.ts`.
- Rebrand by changing the palette values in `src/data/theme.ts` (keep the token
  names; markup uses them), recheck contrast pairs listed in `design.md`, and
  run `npm run test:unit`.
- Supply a wide logo for the home page heading (`heroLogo` in
  `src/data/theme.ts`); it sits on a light background.
- Put the LaTeX author template at the `authorTemplate` path in
  `src/data/conference.ts` (under `public/assets/downloads/`). Until it exists,
  the header Template button links to the author guidelines instead.
- Reset every retained policy file's owner and review date.
- Create tracks and calls as `draft` or `scheduled`.
- For every track, update `editionStatus` and `editionYear` together. Use
  `current` only after that edition's source is confirmed; otherwise keep the
  previous edition as a labelled `reference`.
- Add only deadlines confirmed by the responsible chair.
- Keep previous-year deadlines as `reference` with their real `referenceYear`;
  never let a reference become the homepage's next deadline.
- Add public images and PDFs under `public/assets/`, record rights, and run
  `npm run package:template` after changing archive contents.
- Test repository-subpath deployment before DNS changes.
- Configure the custom domain, verify it in the GitHub organization, and enforce
  HTTPS after certificate issuance.
- Replace placeholder organizers and contact addresses.
- Archive after the conference while retaining durable public routes.
