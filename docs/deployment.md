# Deployment

How the workflows run is described in [ci-cd.md](ci-cd.md). This page covers the
one-time setup of GitHub Pages and a custom domain.

## Dependency lockfile

`package-lock.json` is committed and every workflow installs with `npm ci`, so
CI uses exactly the pinned versions. When you add or upgrade a dependency, run
`npm install` locally and commit the updated lockfile.

## GitHub Pages at the repository URL

Set repository variables:

```text
SITE_URL=https://<github-org>.github.io
BASE_PATH=/<repository>/
```

Choose GitHub Actions as the Pages source. The deploy workflow publishes
protected `main` on every push and once a day; pull requests only validate and
build artifacts.

## Custom domain

When `<conference-domain>` and its DNS owner are known:

1. add `public/CNAME` containing only the domain;
2. set `SITE_URL=https://<conference-domain>` and `BASE_PATH=/`;
3. verify the domain in the owning GitHub organization;
4. use GitHub's current documented DNS records at the DNS provider;
5. wait for certificate issuance and enable **Enforce HTTPS**.

Do not copy DNS IP addresses from old documentation. GitHub cannot mutate the
DNS provider, so domain setup requires the account that owns the zone.

## Protection and rollback

Protect `main`, require CI and one approving review, block force pushes, and use
CODEOWNERS for guidelines and workflows. Optionally require approval in the
`github-pages` environment. Roll back by reverting the responsible commit and
letting the normal workflow deploy that revert.
