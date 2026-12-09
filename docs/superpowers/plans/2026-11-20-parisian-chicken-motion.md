# Parisian Chicken Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development (recommended) or
> superpowers:executing-plans to implement this plan task-by-task. Steps use
> checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the chicken runner a Paris landmark backdrop and state-aware
two-beat gait.

**Architecture:** Keep the outer player transform exclusively owned by the
existing physics render. Add one inner gait wrapper and render the game mode as
a root data attribute so CSS alone controls body, wing, and independent-leg
animation.

**Tech Stack:** Astro 5, inline SVG, scoped CSS, Playwright

**Spec:** `docs/superpowers/specs/2026-11-20-parisian-chicken-motion-design.md`

## Global Constraints

- No change to physics, collision, controls, scoring, or persistence.
- Landmark SVG is decorative and excluded from the accessibility tree.
- Only `running` mode animates.
- Reduced-motion mode has no gait animation.
- No new dependency or external asset.

## Review Focus

- Gait transforms must not overwrite the outer physics jump transform.
- Closing, pausing, game-over, and reopening must leave no running CSS
  animation.
- Reduced-motion turn mode must remain fully playable and visually still.
- Landmark silhouettes must remain behind entities at 320px and desktop widths.
- Dynamic entities must retain their global Astro styling.

---

### Task 1: Paris backdrop and state-aware gait

**Files:**

- Modify: `src/components/easter-eggs/ChickenRunner.astro`
- Modify: `tests/e2e/site.spec.ts`
- Modify: `template-files.json`

**Interfaces:**

- Consumes: existing `GameState.mode` and outer `--player-y` transform.
- Produces: `[data-mode]`, `.chicken-gait`, two independent legs, decorative
  `.paris-landmarks` SVG.

- [x] Write failing browser assertions for running gait, still ready/paused
      states, landmark presence, and reduced-motion animation names.
- [x] Run the scoped Playwright test; local preview binding remains prohibited,
      so record the external limitation and keep it active for CI.
- [x] Replace skyline blocks with the decorative landmark SVG and wrap chicken
      internals in the gait layer.
- [x] Set `root.dataset.mode` during every render and implement running-only
      body/wing/leg keyframes with reduced-motion overrides.
- [x] Add this spec and plan to `template-files.json`.
- [x] Run type check, all unit tests, template package integrity, and
      root/subpath builds with generated-link checks.
