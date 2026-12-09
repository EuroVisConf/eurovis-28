# Header Template Download Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add an unmistakable, responsive Template download action to the
conference masthead.

**Architecture:** Extend the existing `SiteHeader.astro` with one native archive
link using the established `assetPath` helper and theme tokens. Prove its
semantics and archive path in the browser spec, and keep the new design/plan in
the explicit template manifest.

**Tech Stack:** Astro 5, semantic HTML, scoped CSS, inline SVG, Playwright

**Spec:** `docs/superpowers/specs/2026-11-20-header-template-download-design.md`

## Global Constraints

- Visible label is `Template`; accessible name is
  `Download website template (.zip)`.
- Link uses `assetPath('/assets/downloads/eurovis-template.zip')` and the
  `download` attribute.
- Inline icon is decorative and hidden from assistive technology.
- Touch target is at least 44 × 44 CSS pixels.
- The action remains visible and overflow-free at 320px.
- No dependency or JavaScript behavior is added.

## Review Focus

- Repository subpath builds must prefix the archive URL exactly once.
- The header action must remain visible in both configured desktop and 320px
  browser projects.
- Long conference identity text must yield space without pushing the action
  outside the viewport.
- Download interaction must not activate the in-page loading indicator.
- Keyboard focus must remain clearly visible against the signal-orange
  treatment.

---

### Task 1: Primary header template action

**Files:**

- Modify: `src/components/navigation/SiteHeader.astro`
- Modify: `tests/e2e/site.spec.ts`
- Modify: `template-files.json`
- Create: `docs/superpowers/specs/2026-11-20-header-template-download-design.md`
- Create: `docs/superpowers/plans/2026-11-20-header-template-download.md`

**Interfaces:**

- Consumes: `assetPath(path: string)` and the generated template archive.
- Produces: one `.template-download` link in the masthead with a base-safe
  archive URL.

- [ ] **Step 1: Extend the browser test with failing header-action assertions**

Assert that the first `Download website template (.zip)` link is visible, has
`download`, ends in `/assets/downloads/eurovis-template.zip`, returns a ZIP
response, and does not cause horizontal overflow in both Playwright projects.

- [ ] **Step 2: Run the scoped browser test and verify RED**

Run: `npm run test:e2e -- --grep "template download"`

Expected: FAIL because no download action exists in the header. If the local
sandbox rejects the preview port, record the limitation and keep the test active
for CI.

- [ ] **Step 3: Implement the native header action**

Add the link after desktop navigation, with decorative inline SVG, visible
`Template` label, 44px minimum dimensions, signal-orange surface, rectangular
border/shadow, responsive spacing, and no JavaScript.

- [ ] **Step 4: Add the approved spec and plan to the archive manifest**

Add both exact documentation paths to `template-files.json`.

- [ ] **Step 5: Run verification**

Run `npm run check`, `npm run test:unit`, `npm run package:template`,
`unzip -t public/assets/downloads/eurovis-template.zip`, and root/subpath
production builds with generated-link checks.

Expected: all non-browser checks pass and both builds contain the correctly
prefixed archive link.

- [ ] **Step 6: Commit**

```bash
git add src/components/navigation/SiteHeader.astro tests/e2e/site.spec.ts template-files.json docs/superpowers
git commit -m "feat: feature template download in header"
```
