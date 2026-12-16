import { describe, expect, it } from "vitest";
import type { Background, Character } from "../../types";
import { createDefaultProgress } from "../save/saveStorage";
import { unlockCharacter } from "../progression/unlocks";
import {
  DISCOVERY_CRYSTAL_REWARD,
  countUndiscoveredCharacters,
  discoverCharacter,
  getVisibleCharacters,
  recordDialogueRead,
} from "./discovery";
import { getArchiveEntries } from "./archive";

function makeCharacter(id: string, overrides: Partial<Character> = {}): Character {
  return {
    id,
    name: id,
    sprite: "",
    location: "loc",
    position: { x: 0, y: 0, scale: 1 },
    dialogue: ["Hi"],
    description: "",
    initiallyVisible: true,
    ...overrides,
  };
}

const progress = createDefaultProgress();

describe("discoverCharacter", () => {
  it("records the discovery and pays the reward once", () => {
    const first = discoverCharacter(progress, "a");
    expect(first.discoveredCharacterIds).toEqual(["a"]);
    expect(first.crystals).toBe(progress.crystals + DISCOVERY_CRYSTAL_REWARD);

    const second = discoverCharacter(first, "a");
    expect(second).toBe(first);
  });
});

describe("getVisibleCharacters", () => {
  const characters = [
    makeCharacter("a"),
    makeCharacter("b", { location: "other" }),
    makeCharacter("hidden", { initiallyVisible: false }),
  ];

  it("shows only available characters of the location", () => {
    expect(getVisibleCharacters(characters, "loc", null, progress).map((c) => c.id)).toEqual(["a"]);
  });

  it("shows hidden characters once unlocked", () => {
    const unlocked = unlockCharacter(progress, "hidden");
    const ids = getVisibleCharacters(characters, "loc", null, unlocked).map((c) => c.id);
    expect(ids).toEqual(["a", "hidden"]);
  });

  it("respects the background's npcIds", () => {
    const background: Background = {
      id: "bg",
      name: "bg",
      image: "",
      locationId: "loc",
      unlockedByDefault: true,
      npcIds: ["hidden"],
    };
    const unlocked = unlockCharacter(progress, "hidden");
    const ids = getVisibleCharacters(characters, "loc", background, unlocked).map((c) => c.id);
    expect(ids).toEqual(["hidden"]);
  });

  it("shows a newly added character without any UI change", () => {
    const withNewNpc = [...characters, makeCharacter("brand_new")];
    expect(getVisibleCharacters(withNewNpc, "loc", null, progress).map((c) => c.id)).toContain(
      "brand_new",
    );
  });
});

describe("countUndiscoveredCharacters", () => {
  it("ignores discovered and unavailable characters", () => {
    const characters = [makeCharacter("a"), makeCharacter("b"), makeCharacter("c", { initiallyVisible: false })];
    const afterDiscovery = discoverCharacter(progress, "a");
    expect(countUndiscoveredCharacters(characters, afterDiscovery)).toBe(1);
  });
});

describe("recordDialogueRead", () => {
  it("keeps the furthest line read and ignores smaller or invalid values", () => {
    const read2 = recordDialogueRead(progress, "a", 2);
    expect(read2.dialogueProgress).toEqual({ a: 2 });
    expect(recordDialogueRead(read2, "a", 1)).toBe(read2);
    expect(recordDialogueRead(read2, "a", 0)).toBe(read2);
    expect(recordDialogueRead(read2, "a", 3).dialogueProgress.a).toBe(3);
  });
});

describe("getArchiveEntries", () => {
  const characters = [makeCharacter("a", { dialogue: ["1", "2", "3"] }), makeCharacter("h", { initiallyVisible: false })];

  it("lists available characters and hides locked ones", () => {
    expect(getArchiveEntries(characters, progress).map((entry) => entry.character.id)).toEqual(["a"]);
  });

  it("shows read dialogue only for discovered characters", () => {
    const met = recordDialogueRead(discoverCharacter(progress, "a"), "a", 2);
    const entry = getArchiveEntries(characters, met)[0];
    expect(entry.isDiscovered).toBe(true);
    expect(entry.linesRead).toEqual(["1", "2"]);
    expect(getArchiveEntries(characters, recordDialogueRead(progress, "a", 2))[0].linesRead).toEqual([]);
  });
});
