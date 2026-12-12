export type GameMode = 'ready' | 'running' | 'paused' | 'game-over';
export type EntityKind = 'egg' | 'obstacle';

export interface GameEntity {
  id: number;
  kind: EntityKind;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface GamePlayer {
  y: number;
  vy: number;
  grounded: boolean;
  /** Jumps used since last touching the ground (double jump allows 2). */
  jumps: number;
}

export interface GameState {
  mode: GameMode;
  score: number;
  bestScore: number;
  speed: number;
  elapsedMs: number;
  spawnInMs: number;
  nextId: number;
  player: GamePlayer;
  entities: GameEntity[];
}

const START_SPEED = 180;
const MAX_SPEED = 420;
const WORLD_WIDTH = 640;
const PLAYER_X = 64;
const GRAVITY = 1100;
const JUMP_VELOCITY = 430;
const DOUBLE_JUMP_VELOCITY = 380;
const MAX_JUMPS = 2;

export function createGameState(bestScore = 0): GameState {
  return {
    mode: 'ready',
    score: 0,
    bestScore,
    speed: START_SPEED,
    elapsedMs: 0,
    spawnInMs: 900,
    nextId: 1,
    player: { y: 0, vy: 0, grounded: true, jumps: 0 },
    entities: [],
  };
}

export function startGame(state: GameState): GameState {
  if (state.mode !== 'ready' && state.mode !== 'paused') return state;
  return { ...state, mode: 'running' };
}

export function jumpGame(state: GameState): GameState {
  if (state.mode !== 'running') return state;
  const { player } = state;
  const used = player.grounded ? 0 : Math.max(1, player.jumps);
  if (used >= MAX_JUMPS) return state;
  return {
    ...state,
    player: {
      y: player.y,
      vy: used === 0 ? JUMP_VELOCITY : DOUBLE_JUMP_VELOCITY,
      grounded: false,
      jumps: used + 1,
    },
  };
}

export function pauseGame(state: GameState): GameState {
  return state.mode === 'running' ? { ...state, mode: 'paused' } : state;
}

export function restartGame(state: GameState): GameState {
  return createGameState(state.bestScore);
}

function overlaps(player: GamePlayer, entity: GameEntity): boolean {
  const playerLeft = PLAYER_X + 6;
  const playerRight = PLAYER_X + 27;
  const playerBottom = player.y + 4;
  const playerTop = player.y + 29;
  return (
    playerLeft < entity.x + entity.width &&
    playerRight > entity.x &&
    playerBottom < entity.y + entity.height &&
    playerTop > entity.y
  );
}

function spawn(state: GameState, random: () => number): GameState {
  const kind: EntityKind = random() < 0.66 ? 'egg' : 'obstacle';
  const variation = random();
  const entity: GameEntity =
    kind === 'egg'
      ? {
          id: state.nextId,
          kind,
          x: WORLD_WIDTH + 10,
          y: 8 + variation * 68,
          width: 22,
          height: 22,
        }
      : {
          id: state.nextId,
          kind,
          x: WORLD_WIDTH + 10,
          y: 0,
          width: 18 + variation * 15,
          height: 28 + variation * 18,
        };
  return {
    ...state,
    nextId: state.nextId + 1,
    spawnInMs: 650 + random() * 650,
    entities: [...state.entities, entity],
  };
}

function advance(
  state: GameState,
  deltaMs: number,
  random: () => number,
): GameState {
  const seconds = deltaMs / 1000;
  const elapsedMs = state.elapsedMs + deltaMs;
  const speed = Math.min(MAX_SPEED, START_SPEED + elapsedMs * 0.002);
  let vy = state.player.vy - GRAVITY * seconds;
  let y = state.player.y + vy * seconds;
  let grounded = false;
  let jumps = state.player.jumps;
  if (y <= 0) {
    y = 0;
    vy = 0;
    grounded = true;
    jumps = 0;
  }
  const player = { y, vy, grounded, jumps };
  let next: GameState = {
    ...state,
    elapsedMs,
    speed,
    spawnInMs: state.spawnInMs - deltaMs,
    player,
    entities: state.entities
      .map((entity) => ({ ...entity, x: entity.x - speed * seconds }))
      .filter((entity) => entity.x + entity.width > -10),
  };
  if (next.spawnInMs <= 0) next = spawn(next, random);

  let score = next.score;
  const remaining: GameEntity[] = [];
  for (const entity of next.entities) {
    if (!overlaps(player, entity)) {
      remaining.push(entity);
      continue;
    }
    if (entity.kind === 'egg') {
      score += 1;
      continue;
    }
    return {
      ...next,
      mode: 'game-over',
      score,
      bestScore: Math.max(next.bestScore, score),
      entities: remaining.concat(
        next.entities.filter(
          (item) =>
            item.id !== entity.id &&
            !remaining.some((kept) => kept.id === item.id),
        ),
      ),
    };
  }
  return { ...next, score, entities: remaining };
}

export function stepGame(
  state: GameState,
  deltaMs: number,
  random: () => number = Math.random,
): GameState {
  if (state.mode !== 'running') return state;
  let remaining = Math.min(100, Math.max(0, deltaMs));
  let next = state;
  while (remaining > 0 && next.mode === 'running') {
    const step = Math.min(8, remaining);
    next = advance(next, step, random);
    remaining -= step;
  }
  return next;
}
