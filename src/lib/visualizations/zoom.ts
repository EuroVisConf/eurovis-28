export const MAX_ZOOM = 16;

export function clampZoom(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.max(1, zoom));
}

export interface ZoomState {
  zoom: number;
  scrollLeft: number;
  /** Distance from the canvas start to the plot start (label column), px. */
  plotOffset: number;
  /** Plot width at 1× zoom, px. */
  plotWidth: number;
}

/**
 * Scroll position that keeps the date under `pointerX` (px from the left
 * edge of the scroll viewport) in place when zooming to `nextZoom`. At 1×
 * the canvas fits the viewport, so the extra scrollable width is
 * plotWidth × (zoom − 1).
 */
export function scrollForZoom(
  state: ZoomState,
  nextZoom: number,
  pointerX: number,
): number {
  const fraction = Math.min(
    1,
    Math.max(
      0,
      (state.scrollLeft + pointerX - state.plotOffset) /
        (state.plotWidth * state.zoom),
    ),
  );
  const target =
    state.plotOffset + fraction * state.plotWidth * nextZoom - pointerX;
  return Math.min(state.plotWidth * (nextZoom - 1), Math.max(0, target));
}
