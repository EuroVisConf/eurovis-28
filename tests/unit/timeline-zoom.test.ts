import { describe, expect, it } from 'vitest';
import {
  clampZoom,
  scrollForZoom,
  MAX_ZOOM,
} from '../../src/lib/visualizations/zoom';

describe('timeline zoom', () => {
  it('keeps zoom between 1× and the maximum', () => {
    expect(clampZoom(0.2)).toBe(1);
    expect(clampZoom(3)).toBe(3);
    expect(clampZoom(1000)).toBe(MAX_ZOOM);
  });

  it('keeps the date under the pointer fixed while zooming', () => {
    // Plot starts 192px into the canvas; the viewport is 800px wide.
    const before = { zoom: 1, scrollLeft: 0, plotOffset: 192, plotWidth: 600 };
    const pointerX = 492; // halfway across the 600px plot
    const next = scrollForZoom(before, 2, pointerX);
    // At 2× the plot is 1200px; the halfway date sits at 192 + 600 = 792px,
    // so scrolling 300px keeps it at viewport x = 492.
    expect(next).toBeCloseTo(300);
  });

  it('never scrolls before the start', () => {
    const state = { zoom: 2, scrollLeft: 0, plotOffset: 192, plotWidth: 600 };
    expect(scrollForZoom(state, 1, 100)).toBe(0);
  });
});
