import type { Card, GachaBanner, GameContent, PlayerProgress } from "../types";
import { createDefaultProgress } from "./save/saveStorage";

/** Builders shared by the system tests. */
export function makeProgress(changes: Partial<PlayerProgress> = {}): PlayerProgress {
  return { ...createDefaultProgress(), ...changes };
}

export function makeCard(id: string, rarity: Card["rarity"]): Card {
  return { id, name: id, rarity, image: `${id}.svg` };
}

export function makeCardMap(cards: Card[]): Map<string, Card> {
  return new Map(cards.map((card) => [card.id, card]));
}

export function makeBanner(changes: Partial<GachaBanner> = {}): GachaBanner {
  return {
    id: "banner",
    name: "Banner",
    description: "",
    active: true,
    singlePullCost: 100,
    tenPullCost: 900,
    rates: { 1: 50, 2: 30, 3: 15, 4: 5 },
    cardIds: ["c1a", "c1b", "c2", "c3", "c4"],
    ...changes,
  };
}

export const SAMPLE_CARDS: Card[] = [
  makeCard("c1a", 1),
  makeCard("c1b", 1),
  makeCard("c2", 2),
  makeCard("c3", 3),
  makeCard("c4", 4),
];

export function makeContent(changes: Partial<GameContent> = {}): GameContent {
  return {
    profile: { name: "", tagline: "", bio: [], skills: [], links: [] },
    projects: [],
    stories: [],
    articles: [],
    characters: [],
    backgrounds: [],
    locations: [
      { id: "a", name: "A", description: "", unlockedByDefault: true, objects: [
        { id: "o1", name: "O1", position: { x: 0, y: 0 }, size: { width: 1, height: 1 }, dialogue: ["x"] },
        { id: "o_hidden", name: "H", position: { x: 0, y: 0 }, size: { width: 1, height: 1 }, dialogue: ["x"], hidden: true },
      ] },
      { id: "b", name: "B", description: "", unlockedByDefault: false },
    ],
    events: [],
    missions: [],
    gifts: [],
    cards: SAMPLE_CARDS,
    banners: [],
    ...changes,
  };
}

/** A repeating list of "random" numbers, so rolls are predictable in tests. */
export function sequenceRandom(values: number[]): () => number {
  let index = 0;
  return () => values[index++ % values.length];
}

/** Small seeded generator (mulberry32) for statistical tests. */
export function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}
