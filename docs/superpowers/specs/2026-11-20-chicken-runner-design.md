# Chicken runner easter egg

**Status:** Approved  
**Date:** 2026-11-20

## Intent

Replace the passive chicken animation with a small Chrome-Dino-style conference
easter egg. It should feel like a hand-made signature detail, not a separate
game product or a dependency-heavy feature. Correct the favicon at the same time
so it reads unmistakably as `EV`, never `IE`.

## Selected approach

Build the runner with ordinary semantic HTML, CSS transforms, and a small
TypeScript module. This is more accessible and easier to theme/test than canvas,
while remaining smooth enough for one character, pickups, and obstacles.

Alternatives considered:

- A no-fail egg collector was simpler but less recognizably Dino-like.
- A timed challenge added rules without improving the hidden surprise.
- Canvas offered more drawing freedom but weakened DOM accessibility and yearly
  maintainability.

## Interaction

- Keep both discoveries: click the footer plot mark or type `chicken` outside a
  form field.
- The panel opens focused on a **Start game** control with concise instructions.
- Space, Arrow Up, click, or tap starts and jumps. Inputs do not scroll the page
  while the game owns focus.
- The chicken runs in place while the world travels right-to-left.
- Floating eggs are collectible. Each collected egg increments `EGGS` by one.
- Visualization-themed bars/plot marks are obstacles. Collision ends the run.
- Space, Arrow Up, click, or tap restarts after game over.
- Escape and the close button dismiss the panel and restore prior focus.
- The game pauses when its tab becomes hidden and resumes without a time jump.
- Best score is stored locally when storage is available; storage failure must
  not prevent play.

## Presentation

```text
EGGS  07       BEST  18                                  ×
──────────────────────────────────────────────────────────
  chicken       egg          chart bar      egg
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Space / ↑ / tap to jump
```

Use the current research blue, plot cyan, signal orange, graphite, and paper
tokens. The chicken remains a compact geometric CSS character. Eggs and
obstacles have labels available to assistive technology but no noisy live
announcement per animation frame. Only score, start, pause, and game-over state
changes use a polite live region.

The panel stays within the viewport at 320px. Touch targets are at least 44px.
Gameplay does not begin automatically. With `prefers-reduced-motion: reduce`,
the panel remains operable as a turn-based jump-and-advance interaction: each
activation advances the world one safe step rather than running a continuous
animation.

## Game model

Keep physics and collision logic in a pure module, separate from DOM rendering:

- fixed timestep with bounded delta;
- player vertical position and velocity;
- deterministic spawn/update functions given an injected random value;
- rectangular collision with forgiving player bounds;
- states `ready`, `running`, `paused`, and `game-over`;
- increasing but capped world speed;
- cleanup cancels the animation frame and removes transient entities.

This boundary supports unit tests for jumping, collection, collision, pausing,
restart, and deterministic spawning without a browser.

## Favicon

Replace `public/favicon.svg` with a square `EV` mark. The `E` is white, the `V`
is signal orange, and there is no independent vertical stroke that can be read
as an `I`. Preserve the blue background, adequate padding, and a simple shape
that remains legible at 16px. The existing base-safe favicon link remains.

## Verification

- Unit-test the pure game state transitions, physics, score, collision, pause,
  restart, and seeded spawning.
- Browser-test keyboard and tap start/jump, egg collection, game over/restart,
  Escape dismissal, focus restoration, reduced motion, and form-field isolation.
- Build at root and repository subpath and verify favicon/game assets resolve.
- Preserve the existing hidden chicken discovery E2E test while changing its
  expectation from passive animation to the ready game state.
