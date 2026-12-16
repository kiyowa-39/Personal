import { describe, expect, it } from "vitest";
import { gameContent } from "../data";
import { makeProgress } from "../systems/testHelpers";
import { progressReducer } from "./progressReducer";

const TODAY = "2026-12-16";

/** These tests run real actions through the reducer, the same path the interface uses. */
describe("progressReducer: stage 3 actions", () => {
  it("claims a mission only once", () => {
    const mission = gameContent.missions.find((item) => item.id === "special_first_pull");
    if (!mission) throw new Error("sample mission missing");
    const start = makeProgress({ totalPulls: 1, crystals: 0 });
    const claimed = progressReducer(start, { type: "claimMission", mission, content: gameContent, today: TODAY });
    const again = progressReducer(claimed, { type: "claimMission", mission, content: gameContent, today: TODAY });
    expect(claimed.crystals).toBe(mission.reward.crystals);
    expect(again).toBe(claimed);
  });

  it("unlocks content from a mission reward", () => {
    const mission = gameContent.missions.find((item) => item.id === "character_three");
    if (!mission) throw new Error("sample mission missing");
    const start = makeProgress({ discoveredCharacterIds: ["a", "b", "c"] });
    const claimed = progressReducer(start, { type: "claimMission", mission, content: gameContent, today: TODAY });
    expect(claimed.unlockedLocationIds).toContain("cafe");
  });

  it("applies a pull and ignores one the player cannot pay for", () => {
    const card = gameContent.cards[0];
    const paid = progressReducer(makeProgress({ crystals: 100 }), { type: "applyPull", cost: 100, cards: [card], today: TODAY });
    expect(paid.crystals).toBe(0);
    expect(paid.cardCollection[card.id]).toBe(1);

    const poor = makeProgress({ crystals: 50 });
    expect(progressReducer(poor, { type: "applyPull", cost: 100, cards: [card], today: TODAY })).toBe(poor);
  });

  it("records screen visits once and conversations per day", () => {
    let progress = makeProgress();
    progress = progressReducer(progress, { type: "visitScreen", screen: "about" });
    progress = progressReducer(progress, { type: "visitScreen", screen: "about" });
    expect(progress.visitedScreenIds).toEqual(["about"]);

    progress = progressReducer(progress, { type: "recordConversation", today: TODAY });
    progress = progressReducer(progress, { type: "recordConversation", today: TODAY });
    expect(progress.daily.conversations).toBe(2);
    progress = progressReducer(progress, { type: "recordConversation", today: "2026-12-17" });
    expect(progress.daily).toMatchObject({ dateKey: "2026-12-17", conversations: 1 });
  });

  it("replaces progress when a validated backup is imported", () => {
    const current = makeProgress({ crystals: 10 });
    const backup = makeProgress({ crystals: 900, visitedScreenIds: ["saveData"] });
    const restored = progressReducer(current, { type: "replaceProgress", progress: backup });
    expect(restored).toBe(backup);
    expect(restored.crystals).toBe(900);
  });

  it("reset returns every stage 3 field to its default", () => {
    const dirty = makeProgress({ cardCollection: { a: 1 }, claimedRewards: { x: "once" }, totalPulls: 9 });
    const reset = progressReducer(dirty, { type: "resetProgress" });
    expect(reset.cardCollection).toEqual({});
    expect(reset.claimedRewards).toEqual({});
    expect(reset.totalPulls).toBe(0);
  });
});
