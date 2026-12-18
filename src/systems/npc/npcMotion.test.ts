import { describe, expect, it } from "vitest";
import type { Character } from "../../types";
import {
  CONVERSATION_GAP,
  OFFSCREEN_LEFT_X,
  arrangeConversationPair,
  buildInitialActors,
  chooseEnterTarget,
  chooseWanderTarget,
  moveDurationMs,
  rosterCapacity,
} from "./npcMotion";

const character = (overrides: Partial<Character> = {}): Character => ({
  id: "npc_a",
  name: "A",
  sprite: "a.png",
  location: "loc",
  position: { x: 50, y: 84, scale: 1 },
  dialogue: ["Hi"],
  description: "",
  initiallyVisible: true,
  ...overrides,
});

describe("npc motion helpers", () => {
  it("starts every roster character on screen at their data position", () => {
    const actors = buildInitialActors([character(), character({ id: "npc_b", position: { x: 30, y: 80, scale: 1 } })]);
    expect(Object.keys(actors)).toEqual(["npc_a", "npc_b"]);
    expect(actors.npc_a).toMatchObject({ x: 50, y: 84, phase: "idle", bubble: null });
    expect(actors.npc_b.x).toBe(30);
  });

  it("keeps a smaller on-screen roster as characters rotate", () => {
    expect(rosterCapacity(6)).toBe(4);
    expect(rosterCapacity(4)).toBe(3);
    expect(rosterCapacity(3)).toBe(2);
    expect(rosterCapacity(2)).toBe(2);
  });

  it("wanders locally and stays on the walkable ground", () => {
    const base = { x: 10, y: 90, scale: 1 };
    for (const value of [0, 0.25, 0.5, 0.75, 0.99]) {
      const target = chooseWanderTarget({ x: 10, y: 90 }, base, () => value);
      expect(target.x).toBeGreaterThanOrEqual(8);
      expect(target.x).toBeLessThanOrEqual(92);
      expect(target.y).toBeGreaterThanOrEqual(77);
      expect(target.y).toBeLessThanOrEqual(90);
    }
  });

  it("enters from off screen with a target inside the walkable area", () => {
    const target = chooseEnterTarget(character({ position: { x: 95, y: 84, scale: 1 } }), () => 0.9);
    expect(target.x).toBeLessThan(92);
    expect(target.x).toBeGreaterThan(8);
    expect(OFFSCREEN_LEFT_X).toBeLessThan(0);
  });

  it("places two speakers right next to each other, even near the edges", () => {
    for (const firstX of [10, 50, 90]) {
      const result = arrangeConversationPair({ x: firstX, y: 84 }, { x: 20, y: 82 });
      expect(Math.abs(result.first.x - result.second.x)).toBeCloseTo(CONVERSATION_GAP, 1);
      expect(result.first.y).toBe(result.second.y);
      expect(result.first.x).toBeGreaterThanOrEqual(8);
      expect(result.second.x).toBeLessThanOrEqual(92);
    }
  });

  it("takes longer to walk further away", () => {
    expect(moveDurationMs({ x: 0, y: 84 }, { x: 2, y: 84 })).toBeLessThan(
      moveDurationMs({ x: 0, y: 84 }, { x: 12, y: 84 }),
    );
  });
});
