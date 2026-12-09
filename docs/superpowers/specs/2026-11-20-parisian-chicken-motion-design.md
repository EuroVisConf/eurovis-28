# Parisian Chicken Motion Design

**Status:** Approved 2026-11-20

## Intent

Make the hidden runner feel deliberately Parisian and make the chicken visibly
run, while preserving the restrained EuroVis visual language, game physics,
accessibility, and reduced-motion behavior.

## Approved treatment

- Replace the abstract block skyline with an `aria-hidden` inline SVG silhouette
  containing the Eiffel Tower, Arc de Triomphe, and low Paris rooflines in quiet
  research blue.
- Keep landmarks atmospheric: low contrast, behind gameplay, no labels, no
  collision role, and no animation.
- Split the player into an outer element responsible only for physics/jump
  translation and an inner gait element responsible for motion.
- While `data-mode="running"`, use a two-beat gait: alternating independent
  legs, a subtle inner-body bob, and counter-moving wing.
- Ready, paused, and game-over modes remain still.
- Under `prefers-reduced-motion: reduce`, all gait animation is disabled,
  including in turn mode.
- Use only native HTML, inline SVG, and CSS; no bitmap, Canvas, dependency, or
  remote asset.

## Alternatives considered

- Sprite sheet: rejected because it adds a bitmap asset and conflicts with the
  geometric visual language.
- Canvas: rejected because it weakens maintainability and accessible inspection.
- Animate the physics element directly: rejected because gait transforms would
  conflict with jump positioning.
