import { describe, expect, it } from 'vitest';
import {
  createGameState,
  jumpGame,
  pauseGame,
  restartGame,
  startGame,
  stepGame,
  type GameState,
} from '../../src/lib/chicken-game';

function running(overrides: Partial<GameState> = {}): GameState {
  return { ...startGame(createGameState()), ...overrides };
}

describe('chicken runner model', () => {
  it('starts ready, begins running, and only jumps while grounded', () => {
    const ready = createGameState(4);
    expect(ready).toMatchObject({
      mode: 'ready',
      score: 0,
      bestScore: 4,
      speed: 180,
      player: { y: 0, vy: 0, grounded: true, jumps: 0 },
    });
    const airborne = jumpGame(startGame(ready));
    expect(airborne).toMatchObject({
      mode: 'running',
      player: { grounded: false, jumps: 1 },
    });
  });

  it('allows one extra jump in mid-air, then no more until landing', () => {
    // stepGame caps a frame at 100ms, so advance in frames.
    const advanceMs = (state: GameState, ms: number) => {
      let next = state;
      for (let t = 0; t < ms; t += 100) next = stepGame(next, 100, () => 1);
      return next;
    };
    const first = jumpGame(running());
    const falling = advanceMs(first, 500);
    expect(falling.player.vy).toBeLessThan(0);
    const second = jumpGame(falling);
    expect(second.player).toMatchObject({ jumps: 2, grounded: false });
    expect(second.player.vy).toBeGreaterThan(0);
    expect(jumpGame(second)).toEqual(second);
    const landed = advanceMs(second, 1_500);
    expect(landed.mode).toBe('running');
    expect(landed.player).toMatchObject({ grounded: true, jumps: 0 });
    expect(jumpGame(landed).player.jumps).toBe(1);
  });

  it('bounds large deltas and still detects an obstacle crossed during a frame', () => {
    const state = running({
      speed: 420,
      entities: [
        { id: 1, kind: 'obstacle', x: 100, y: 0, width: 8, height: 34 },
      ],
    });
    expect(stepGame(state, 5_000, () => 1).mode).toBe('game-over');
  });

  it('spawns deterministic eggs and obstacles from injected randomness', () => {
    const values = [0.2, 0.5, 0.4];
    const egg = stepGame(
      running({ spawnInMs: 0 }),
      16,
      () => values.shift() ?? 0.5,
    );
    expect(egg.entities[0]).toMatchObject({ id: 1, kind: 'egg' });

    const obstacleValues = [0.9, 0.3];
    const obstacle = stepGame(
      running({ spawnInMs: 0 }),
      16,
      () => obstacleValues.shift() ?? 0.5,
    );
    expect(obstacle.entities[0]).toMatchObject({
      id: 1,
      kind: 'obstacle',
      y: 0,
    });
  });

  it('collects eggs, removes them, and increments the score', () => {
    const state = running({
      entities: [{ id: 1, kind: 'egg', x: 72, y: 5, width: 22, height: 22 }],
    });
    expect(stepGame(state, 16, () => 1)).toMatchObject({
      mode: 'running',
      score: 1,
      entities: [],
    });
  });

  it('ends on obstacle collision and records the best score', () => {
    const state = running({
      score: 6,
      bestScore: 4,
      entities: [
        { id: 1, kind: 'obstacle', x: 72, y: 0, width: 22, height: 34 },
      ],
    });
    expect(stepGame(state, 16, () => 1)).toMatchObject({
      mode: 'game-over',
      score: 6,
      bestScore: 6,
    });
  });

  it('does not advance while paused and caps increasing speed', () => {
    const state = pauseGame(
      running({
        elapsedMs: 100_000,
        speed: 419,
        entities: [
          { id: 1, kind: 'egg', x: 500, y: 40, width: 22, height: 22 },
        ],
      }),
    );
    expect(stepGame(state, 100, () => 1)).toEqual(state);
    expect(stepGame(startGame(state), 100, () => 1).speed).toBeLessThanOrEqual(
      420,
    );
  });

  it('restarts with a clean world while preserving the best score', () => {
    const state = running({
      mode: 'game-over',
      score: 5,
      bestScore: 8,
      nextId: 9,
      entities: [{ id: 8, kind: 'egg', x: 20, y: 20, width: 22, height: 22 }],
    });
    expect(restartGame(state)).toMatchObject({
      mode: 'ready',
      score: 0,
      bestScore: 8,
      nextId: 1,
      entities: [],
    });
  });
});
