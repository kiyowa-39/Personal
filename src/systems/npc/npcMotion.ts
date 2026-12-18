import type { Character, NpcPosition } from "../../types";

export type NpcPhase = "idle" | "walking" | "entering" | "exiting" | "chatting";

export interface NpcActorState {
  id: string;
  /** Current target position, percent of the stage. */
  x: number;
  y: number;
  facing: 1 | -1;
  phase: NpcPhase;
  /** CSS transition duration for the latest move, in milliseconds. */
  moveMs: number;
  /** Short line shown in the speech bubble above this character, or null. */
  bubble: string | null;
}

export type NpcActors = Record<string, NpcActorState>;

/** Walkable ground area of the stage (x percent, feet y percent). */
export const WALK_BOUNDS = {
  minX: 8,
  maxX: 92,
  minY: 77,
  maxY: 90,
} as const;

export const CONVERSATION_GAP = 10.5;
export const OFFSCREEN_LEFT_X = -14;
export const OFFSCREEN_RIGHT_X = 114;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** How many NPCs stay on screen once the rotation starts. Smaller rosters keep everybody. */
export function rosterCapacity(size: number): number {
  if (size <= 2) return Math.max(0, size);
  if (size === 3) return 2;
  if (size === 4) return 3;
  return 4;
}

export function makeInitialActor(character: Character): NpcActorState {
  return {
    id: character.id,
    x: character.position.x,
    y: character.position.y,
    facing: 1,
    phase: "idle",
    moveMs: 0,
    bubble: null,
  };
}

export function buildInitialActors(characters: Character[]): NpcActors {
  const actors: NpcActors = {};
  for (const character of characters) actors[character.id] = makeInitialActor(character);
  return actors;
}

/** Milliseconds a walk should take. Longer distances take longer, within sensible limits. */
export function moveDurationMs(
  from: { x: number; y: number },
  to: { x: number; y: number },
  msPerUnit = 115,
): number {
  const distance = Math.hypot(to.x - from.x, (to.y - from.y) * 1.8);
  return Math.round(clamp(distance * msPerUnit, 900, 4500));
}

/** A nearby spot to stroll to, staying on the ground of the location. */
export function chooseWanderTarget(
  actor: { x: number; y: number },
  base: NpcPosition,
  random: () => number = Math.random,
): { x: number; y: number; facing: 1 | -1 } {
  const direction = random() < 0.5 ? -1 : 1;
  // Characters stroll near their own spot so the wider stage stays readable instead of bunching up.
  const dx = direction * (2.5 + random() * 6.5);
  const dy = (random() - 0.5) * 3.5;
  const x = clamp(actor.x + dx, Math.max(WALK_BOUNDS.minX, base.x - 13), Math.min(WALK_BOUNDS.maxX, base.x + 13));
  const y = clamp(actor.y + dy, Math.max(WALK_BOUNDS.minY, base.y - 4), Math.min(WALK_BOUNDS.maxY, base.y + 4));
  const facing: 1 | -1 = x >= actor.x ? 1 : -1;
  return { x, y, facing };
}

/** Somewhere inside the walkable area to arrive at when walking in from an edge. */
export function chooseEnterTarget(
  character: Character,
  random: () => number = Math.random,
): { x: number; y: number } {
  const base = character.position;
  const x = clamp(base.x + (random() - 0.5) * 12, Math.max(WALK_BOUNDS.minX + 6, 16), Math.min(WALK_BOUNDS.maxX - 6, 84));
  const y = clamp(base.y + (random() - 0.5) * 3, WALK_BOUNDS.minY, WALK_BOUNDS.maxY);
  return { x, y };
}

/**
 * Where two characters should stand so they are next to each other.
 * The first character keeps their spot when possible; the second stands right beside them.
 */
export function arrangeConversationPair(
  first: { x: number; y: number },
  second: { x: number; y: number },
): { first: { x: number; y: number }; second: { x: number; y: number } } {
  const y = clamp((first.y + second.y) / 2, 80, 88);
  const gap = CONVERSATION_GAP;
  let firstX = clamp(first.x, WALK_BOUNDS.minX + 4, WALK_BOUNDS.maxX - 4);
  const direction = firstX <= 50 ? 1 : -1;
  let secondX = firstX + direction * gap;
  if (secondX > WALK_BOUNDS.maxX - 2) {
    secondX = WALK_BOUNDS.maxX - 2;
    firstX = secondX - gap;
  } else if (secondX < WALK_BOUNDS.minX + 2) {
    secondX = WALK_BOUNDS.minX + 2;
    firstX = secondX + gap;
  }
  return { first: { x: firstX, y }, second: { x: secondX, y } };
}

/** Useful for picking a random item, or undefined when the list is empty. */
export function pickRandom<T>(items: T[], random: () => number = Math.random): T | undefined {
  if (items.length === 0) return undefined;
  return items[Math.floor(random() * items.length)];
}
