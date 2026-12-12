# CI/CD workflows

Three GitHub Actions workflows live in `.github/workflows/`. Dependabot
(`.github/dependabot.yml`) opens weekly pull requests for npm packages and for
the actions themselves; they go through the same validation as any other PR.

## Validate site: `ci.yml`

**Runs on** every pull request and every push to `main`.

Steps, in order (any failure stops the run):

| Step                                          | What it catches                                                |
| --------------------------------------------- | -------------------------------------------------------------- |
| `npm ci`                                      | Installs exactly the versions in `package-lock.json`           |
| `npm run format:check`                        | Files not formatted with Prettier (fix with `npm run format`)  |
| `npm run lint`                                | ESLint and Markdown lint                                       |
| `npm run check`                               | Astro and TypeScript errors, content schema errors             |
| `npm run validate:content`                    | Content collections sync                                       |
| `npm run test:unit`                           | Vitest unit tests (logic, content, conventions)                |
| `npm run build` at `/`                        | Production build at a domain root, then a generated-link check |
| `npm run build` at `/eurovis-test/`           | Build under a repository subpath, then a generated-link check  |
| `unzip -t …/eurovis-template.zip`             | The generated website-source zip is valid                      |
| `npx playwright install` + `npm run test:e2e` | End-to-end tests against the subpath build                     |

If the run fails, the built `dist/` is uploaded as an artifact
(`failed-production-build`) for inspection.

The e2e step serves the build on port 4329 (`PLAYWRIGHT_BASE_URL` points at
`http://127.0.0.1:4329/eurovis-test/`). Locally the same port is used, so tests
can run next to `npm run dev` on 4321.

## Deploy to GitHub Pages: `deploy.yml`

It runs on:

- every push to `main` (for example, a merged pull request);
- a daily schedule at **12:15 UTC**;
- manually, via **Actions → Deploy to GitHub Pages → Run workflow**.

It builds with `withastro/action` and publishes to GitHub Pages. The build reads
two repository variables:

| Variable    | Default                     | Set it to                               |
| ----------- | --------------------------- | --------------------------------------- |
| `SITE_URL`  | `https://<owner>.github.io` | The public origin, e.g. a custom domain |
| `BASE_PATH` | `/<repository>/`            | `/` when served from a custom domain    |

Why the daily run: the site is static, so anything that depends on today's date
is computed at build time: the next deadline, the next date per track, the
timeline's Today line and greyed-out past marks, and the calls page "Next:"
column. Rebuilding just after deadlines close (23:59 AoE is 11:59 UTC) keeps
them current even when nobody merges anything.

GitHub pauses scheduled workflows after 60 days without repository activity. If
the site looks stale, open the Actions tab, re-enable the workflow, or run it by
hand.

Only one deployment runs at a time (`concurrency: pages`); a newer run cancels
an older one in progress.

## Check external links: `link-check.yml`

**Runs on** Mondays at 05:17 UTC, or manually.

It builds the site and requests every external link
(`scripts/check-external-links.mjs`, 8 s timeout per link). A broken link fails
the run; check the run log for the failing URLs and fix them in content or
configuration. It does not deploy anything.

## Recommended repository settings

- Protect `main`: require the **Validate site** check and one approving review,
  block force pushes.
- Use `.github/CODEOWNERS.example` as a starting point so guideline and workflow
  changes request their owners.
- Optionally require approval in the `github-pages` environment before deploys.
- Roll back by reverting the responsible commit; the push to `main` deploys the
  revert.

See [deployment.md](deployment.md) for Pages and custom-domain setup.
