import { describe, expect, it } from "vitest";
import type { Character } from "../../types";
import { getDialogueSets, pickCharacterDialogue } from "./dialoguePicker";

const character: Character = {
  id: "npc_test",
  name: "Test",
  sprite: "test.png",
  location: "loc",
  position: { x: 50, y: 84, scale: 1 },
  dialogue: ["Intro one", "Intro two", "Intro three"],
  dialogueSets: [
    ["Set A1", "Set A2", "Set A3"],
    ["Set B1", "Set B2", "Set B3"],
    ["Set C1", "Set C2", "Set C3"],
  ],
  description: "",
  initiallyVisible: true,
};

describe("pickCharacterDialogue", () => {
  it("uses the base dialogue on the first meeting", () => {
    const lines = pickCharacterDialogue(character, {
      dateKey: "2026-12-17",
      conversationCount: 4,
      hasReadIntro: false,
    });
    expect(lines).toEqual(character.dialogue);
  });

  it("rotates through every extra set without repeating the intro during a day", () => {
    const seen = new Set<string>();
    // Index 0 is the base intro, which is only shown on the first meeting.
    const extraSets = getDialogueSets(character).length - 1;
    for (let count = 0; count < extraSets; count += 1) {
      const lines = pickCharacterDialogue(character, {
        dateKey: "2026-12-17",
        conversationCount: count,
        hasReadIntro: true,
      });
      seen.add(lines.join("|"));
    }
    expect(seen.size).toBe(extraSets);
    expect(seen.has(character.dialogue.join("|"))).toBe(false);
  });

  it("skips dialogue sets already seen today", () => {
    const sets = getDialogueSets(character);
    const seenIndices = [1, 2];
    const picked = pickCharacterDialogue(character, {
      dateKey: "2026-12-17",
      conversationCount: 0,
      hasReadIntro: true,
      seenIndices,
    });
    expect(picked).toEqual(sets[3]);
  });

  it("is deterministic for the same day and counter", () => {
    const first = pickCharacterDialogue(character, {
      dateKey: "2026-12-17",
      conversationCount: 2,
      hasReadIntro: true,
    });
    const second = pickCharacterDialogue(character, {
      dateKey: "2026-12-17",
      conversationCount: 2,
      hasReadIntro: true,
    });
    expect(second).toEqual(first);
  });

  it("falls back to the base dialogue when there are no extra sets", () => {
    const simple = { ...character, dialogueSets: undefined };
    expect(
      pickCharacterDialogue(simple, {
        dateKey: "2026-12-17",
        conversationCount: 9,
        hasReadIntro: true,
      }),
    ).toEqual(character.dialogue);
  });
});
