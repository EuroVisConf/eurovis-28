# Chicken Runner Easter Egg Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the passive chicken animation with an accessible Dino-style
egg-collecting runner and replace the misleading `IE` favicon with an
unmistakable `EV` mark.

**Architecture:** Put deterministic physics, spawning, scoring, and collision in
a pure TypeScript state machine. Render and control it through a dedicated Astro
component imported by the footer; keep discovery, focus, storage,
animation-frame ownership, and reduced-motion behavior at the component
boundary.

**Tech Stack:** Astro 5, TypeScript, semantic HTML, CSS transforms, Vitest,
Playwright

**Spec:** `docs/superpowers/specs/2026-11-20-chicken-runner-design.md`

## Global Constraints

- Preserve both discoveries: footer plot mark and typing `chicken` outside
  form/editable fields.
- Space, Arrow Up, click, and tap start/jump/restart; Escape dismisses and
  restores prior focus.
- Eggs increment the score; visualization bars/marks end the run on collision.
- Gameplay never starts automatically and never captures keys while closed or
  while a user edits a field.
- Pause on hidden documents and resume without a time jump.
- Local-storage failure must not prevent play.
- Reduced motion uses activation-driven turn steps rather than continuous
  animation.
- The panel fits 320px and exposes ready/running/paused/game-over and score
  changes through a polite live region.
- The favicon must read `EV` at small sizes and retain the existing base-safe
  link.
- Add every new source, test, plan, and spec file to the explicit
  downloadable-template manifest.

## Review Focus

- Repeated or held jump input must not create infinite mid-air jumps (Task 1
  tests).
- A large background-tab delta must be bounded and must not tunnel through eggs
  or obstacles (Task 1 tests).
- Closing, reopening, and game-over restart must cancel prior loops and clear
  transient entities (Task 2 browser tests).
- Space in inputs, textareas, selects, buttons, links, or contenteditable
  regions must retain normal page behavior (Task 2 browser tests).
- Storage denial, missing animation APIs, and reduced motion must leave a
  playable/dismissible fallback (Task 2 browser tests).

---

### Task 1: Pure runner game model

**Files:**

- Create: `src/lib/chicken-game.ts`
- Create: `tests/unit/chicken-game.test.ts`

**Interfaces:**

- Produces: `GameState`, `GameEntity`, `createGameState(bestScore?: number)`,
  `startGame(state)`, `jumpGame(state)`,
  `stepGame(state, deltaMs, random?: () => number)`, `pauseGame(state)`, and
  `restartGame(state)`.
- Produces: immutable state transitions for modes
  `ready | running | paused | game-over` and entity kinds `egg | obstacle`.
- Consumes: no DOM or storage APIs.

- [ ] **Step 1: Write failing model tests**

Test literal outcomes for ready/start, grounded jump, rejected mid-air jump,
bounded 100ms delta, deterministic egg/obstacle spawning with injected random
values, egg collection and score, forgiving obstacle collision and best score,
pause no-op, speed cap, and restart clearing entities/score.

- [ ] **Step 2: Run tests and verify RED**

Run: `npm run test:unit -- tests/unit/chicken-game.test.ts`

Expected: FAIL because `src/lib/chicken-game.ts` does not exist.

- [ ] **Step 3: Implement the model**

Use a fixed ground coordinate, gravity/velocity integration, clamped delta,
axis-aligned rectangles with a reduced player hitbox, monotonically increasing
capped speed, and injected randomness only for spawn kind/height/gap. Keep
transitions immutable so a DOM controller can safely render each returned state.

- [ ] **Step 4: Verify scoped and full unit suites**

Run: `npm run test:unit -- tests/unit/chicken-game.test.ts && npm run test:unit`

Expected: all model tests and the existing suite pass.

- [ ] **Step 5: Commit**

```bash
git add src/lib/chicken-game.ts tests/unit/chicken-game.test.ts
git commit -m "feat: add deterministic chicken runner model"
```

### Task 2: Accessible runner component and controls

**Files:**

- Create: `src/components/easter-eggs/ChickenRunner.astro`
- Modify: `src/components/navigation/SiteFooter.astro`
- Modify: `tests/e2e/site.spec.ts`

**Interfaces:**

- Consumes: Task 1 state-transition functions.
- Produces: one `[data-chicken-runner]` dialog-like region with live status,
  score/best displays, game world, start/restart control, close control, and
  controller lifecycle.
- Preserves: `.plot-mark` discovery trigger and the accessible chicken image
  name used by existing tests.

- [ ] **Step 1: Replace the passive E2E expectations with failing game behavior
      tests**

Test ready state after discovery, Space and tap start/jump, a deterministic
test-mode egg collection, obstacle game over and Space restart, Escape
dismissal/focus restoration, no activation from editable controls, one loop
after reopen, hidden-document pause, reduced-motion turn stepping, and no
horizontal overflow at 320px.

- [ ] **Step 2: Run the chicken browser tests and verify RED**

Run: `npm run test:e2e -- --grep "chicken"`

Expected: FAIL because the passive layer has no game state or controls. If
browser packages remain unavailable, record that external prerequisite and keep
the tests active in CI; do not weaken them.

- [ ] **Step 3: Create `ChickenRunner.astro`**

Move chicken HTML/CSS/discovery logic out of the footer. Render a labelled game
region with `role="dialog"`, instructions, score/best, polite status, bounded
world, geometric chicken, entity container, start/restart, and close. Use
current theme tokens, 44px controls, and a 320px-safe layout.

- [ ] **Step 4: Implement the controller lifecycle**

Import Task 1 transitions in the component script. Own one animation-frame ID,
cancel it on close/game-over/restart, bound timestamps, pause on
`visibilitychange`, safely read/write `localStorage`, ignore
editable/interactive targets, prevent page scrolling only while the open game
consumes jump input, and restore invoking focus.

- [ ] **Step 5: Implement reduced-motion turn stepping**

When the media query matches, do not schedule a continuous frame. Each jump
activation advances a fixed number of bounded simulation steps and renders the
result; status text explains the turn-based behavior.

- [ ] **Step 6: Simplify the footer**

Keep the plot-mark button in the footer and render `<ChickenRunner />` once
after the footer. Remove all passive chicken layer markup, styles, keyframes,
and script from `SiteFooter.astro`.

- [ ] **Step 7: Run available verification**

Run: `npm run check`, `npm run test:unit`, and
`npm run test:e2e -- --grep "chicken"`.

Expected: all commands pass in a clean installed environment; unavailable local
browser/tooling is reported exactly.

- [ ] **Step 8: Commit**

```bash
git add src/components/easter-eggs/ChickenRunner.astro src/components/navigation/SiteFooter.astro tests/e2e/site.spec.ts
git commit -m "feat: turn chicken easter egg into runner game"
```

### Task 3: EV favicon, archive handoff, and production verification

**Files:**

- Modify: `public/favicon.svg`
- Create: `tests/unit/brand-assets.test.ts`
- Modify: `template-files.json`
- Modify: `README.md`
- Modify: `AGENTS.md`

**Interfaces:**

- Consumes: Tasks 1–2 new files and the existing base-safe favicon/download
  paths.
- Produces: legible `EV` SVG favicon and a downloadable template containing the
  runner implementation/tests/spec/plan.

- [ ] **Step 1: Write the failing favicon asset test**

Read the real SVG and assert it has an `EV` accessible title, blue background,
one white `E` shape, one orange `V` shape, no separate leading `I` shape, and a
`64 64` viewBox.

- [ ] **Step 2: Run the asset test and verify RED**

Run: `npm run test:unit -- tests/unit/brand-assets.test.ts`

Expected: FAIL because the existing favicon title/shapes still represent `IE`.

- [ ] **Step 3: Replace the favicon**

Create a simple path-based `EV` SVG with research-blue background, white E,
signal-orange V, adequate 16px padding, and `<title>EuroVis EV</title>`. Do not
use text elements or an independent leading vertical stroke.

- [ ] **Step 4: Update manifest and maintenance documentation**

Add the runner component, game module, both new unit tests, this plan, and its
spec to `template-files.json`. Document the hidden discovery and rule that
easter eggs must not capture normal page input or become required navigation.

- [ ] **Step 5: Run final verification**

Run:

```bash
npm run validate:content
npm run test:unit
npm run package:template
unzip -t public/assets/downloads/eurovis-template.zip
SITE_URL=https://eurovis.example BASE_PATH=/ npm run build
node scripts/check-generated-links.mjs dist /
SITE_URL=https://example.github.io BASE_PATH=/eurovis-test/ npm run build
node scripts/check-generated-links.mjs dist /eurovis-test/
npm run test:e2e -- --grep "chicken"
```

Expected: every available command passes; the archive lists the new
implementation/tests/spec/plan, and unavailable browser tooling remains
explicitly unverified.

- [ ] **Step 6: Commit**

```bash
git add public/favicon.svg tests/unit/brand-assets.test.ts template-files.json README.md AGENTS.md docs/superpowers
git commit -m "fix: replace IE favicon with EV mark"
```
