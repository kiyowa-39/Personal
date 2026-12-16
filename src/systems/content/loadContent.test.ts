import { describe, expect, it, vi } from "vitest";
import type { Card, Character, GachaBanner, GameContent, Mission } from "../../types";
import { loadContent } from "./loadContent";

function makeCharacter(overrides: Partial<Character> = {}): Character {
  return {
    id: "npc_a",
    name: "A",
    sprite: "assets/characters/a.svg",
    location: "loc",
    position: { x: 10, y: 80, scale: 1 },
    dialogue: ["Hi"],
    description: "",
    initiallyVisible: true,
    ...overrides,
  };
}

function makeContent(characters: Character[]): GameContent {
  return {
    profile: { name: "", tagline: "", bio: [], skills: [], links: [] },
    projects: [],
    stories: [],
    articles: [],
    characters,
    backgrounds: [
      { id: "bg", name: "Bg", image: "x.svg", locationId: "loc", unlockedByDefault: true },
      { id: "bg_bad", name: "Bad", image: "x.svg", locationId: "nowhere", unlockedByDefault: true },
    ],
    locations: [{ id: "loc", name: "Loc", description: "", unlockedByDefault: true }],
    events: [],
    missions: [],
    gifts: [],
    cards: [],
    banners: [],
  };
}

describe("loadContent", () => {
  it("keeps valid content unchanged", () => {
    const warn = vi.fn();
    const result = loadContent(makeContent([makeCharacter()]), warn);
    expect(result.characters).toHaveLength(1);
    expect(warn).toHaveBeenCalledTimes(1); // only the background with an unknown location
  });

  it("drops duplicate character ids", () => {
    const warn = vi.fn();
    const result = loadContent(makeContent([makeCharacter(), makeCharacter({ name: "Copy" })]), warn);
    expect(result.characters).toHaveLength(1);
    expect(result.characters[0].name).toBe("A");
  });

  it("drops characters in unknown locations or with invalid positions", () => {
    const result = loadContent(
      makeContent([
        makeCharacter({ id: "a", location: "missing" }),
        makeCharacter({ id: "b", position: { x: NaN, y: 1, scale: 1 } }),
        makeCharacter({ id: "c", position: { x: 1, y: 1, scale: 0 } }),
      ]),
      vi.fn(),
    );
    expect(result.characters).toHaveLength(0);
  });

  it("replaces empty dialogue with a fallback line", () => {
    const result = loadContent(makeContent([makeCharacter({ dialogue: [] })]), vi.fn());
    expect(result.characters[0].dialogue.length).toBeGreaterThan(0);
  });

  it("drops duplicate object ids and fills empty object dialogue", () => {
    const content = makeContent([]);
    content.locations = [
      {
        id: "loc",
        name: "Loc",
        description: "",
        unlockedByDefault: true,
        objects: [
          { id: "o1", name: "A", position: { x: 1, y: 1 }, size: { width: 5, height: 5 }, dialogue: [] },
          { id: "o1", name: "B", position: { x: 1, y: 1 }, size: { width: 5, height: 5 }, dialogue: ["x"] },
        ],
      },
    ];
    const objects = loadContent(content, vi.fn()).locations[0].objects ?? [];
    expect(objects).toHaveLength(1);
    expect(objects[0].dialogue.length).toBeGreaterThan(0);
  });

  it("drops backgrounds that point to an unknown location", () => {
    const result = loadContent(makeContent([]), vi.fn());
    expect(result.backgrounds.map((background) => background.id)).toEqual(["bg"]);
  });
});

function makeCard(overrides: Partial<Card> = {}): Card {
  return { id: "card_a", name: "A", rarity: 1, image: "a.svg", ...overrides };
}

function makeBanner(overrides: Partial<GachaBanner> = {}): GachaBanner {
  return {
    id: "banner_a",
    name: "Banner",
    description: "",
    active: true,
    singlePullCost: 100,
    tenPullCost: 900,
    rates: { 1: 60, 2: 40, 3: 0, 4: 0 },
    cardIds: ["card_a", "card_b"],
    ...overrides,
  };
}

function loadWith(changes: Partial<GameContent>) {
  const warn = vi.fn();
  const result = loadContent({ ...makeContent([makeCharacter()]), ...changes }, warn);
  return { result, warn };
}

const sampleCards = [makeCard(), makeCard({ id: "card_b", rarity: 2 })];

describe("loadContent: cards and banners", () => {
  it("keeps a valid banner", () => {
    const { result } = loadWith({ cards: sampleCards, banners: [makeBanner()] });
    expect(result.banners).toHaveLength(1);
  });

  it("drops cards with duplicate ids or an invalid rarity", () => {
    const { result, warn } = loadWith({
      cards: [makeCard(), makeCard(), makeCard({ id: "card_x", rarity: 9 as never })],
    });
    expect(result.cards).toHaveLength(1);
    expect(warn).toHaveBeenCalled();
  });

  it("removes an unknown character link from a card but keeps the card", () => {
    const { result } = loadWith({ cards: [makeCard({ characterId: "npc_missing" })] });
    expect(result.cards[0].characterId).toBeUndefined();
  });

  it("skips banners whose rates do not add up to 100", () => {
    const { result, warn } = loadWith({ cards: sampleCards, banners: [makeBanner({ rates: { 1: 60, 2: 30, 3: 0, 4: 0 } })] });
    expect(result.banners).toHaveLength(0);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("add up to 90"));
  });

  it("skips banners with a rate for a rarity that has no card", () => {
    const { result } = loadWith({ cards: sampleCards, banners: [makeBanner({ rates: { 1: 50, 2: 40, 3: 10, 4: 0 } })] });
    expect(result.banners).toHaveLength(0);
  });

  it("skips banners with invalid costs", () => {
    const { result } = loadWith({ cards: sampleCards, banners: [makeBanner({ singlePullCost: 0 })] });
    expect(result.banners).toHaveLength(0);
  });

  it("ignores unknown cards in a pool and featured cards outside it", () => {
    const { result } = loadWith({
      cards: sampleCards,
      banners: [makeBanner({ cardIds: ["card_a", "card_b", "card_missing"], featuredCardIds: ["card_zzz"] })],
    });
    expect(result.banners[0].cardIds).toEqual(["card_a", "card_b"]);
    expect(result.banners[0].featuredCardIds).toEqual([]);
  });
});

describe("loadContent: missions and gifts", () => {
  const mission = (overrides: Partial<Mission> = {}): Mission => ({
    id: "m1",
    title: "M",
    description: "",
    category: "daily",
    requirement: { type: "metric", metric: "totalPulls", target: 1 },
    reward: { crystals: 10 },
    ...overrides,
  });

  it("drops duplicate mission ids and invalid targets", () => {
    const { result } = loadWith({
      missions: [mission(), mission(), mission({ id: "m2", requirement: { type: "metric", metric: "totalPulls", target: 0 } })],
    });
    expect(result.missions.map((item) => item.id)).toEqual(["m1"]);
  });

  it("removes reward unlocks that point at missing content", () => {
    const { result, warn } = loadWith({
      missions: [mission({ reward: { crystals: 5, unlockLocationId: "loc", unlockBackgroundId: "nope", unlockCharacterId: "nobody" } })],
      gifts: [{ id: "g", title: "G", description: "", cycle: "once", reward: { unlockLocationId: "nope" } }],
    });
    expect(result.missions[0].reward).toEqual({ crystals: 5, unlockLocationId: "loc" });
    expect(result.gifts[0].reward).toEqual({});
    expect(warn).toHaveBeenCalledTimes(1 + 2 + 1); // bad background in makeContent + 2 mission refs + 1 gift ref
  });
});
