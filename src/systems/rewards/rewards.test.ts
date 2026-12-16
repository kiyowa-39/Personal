import { describe, expect, it } from "vitest";
import { makeContent, makeProgress } from "../testHelpers";
import { claimGift, countClaimableGifts, isGiftClaimed } from "./gifts";
import { applyReward, claimReward, describeReward, getCycleKey } from "./rewards";

const TODAY = "2026-12-16";

describe("applyReward", () => {
  it("adds crystals, experience and unlocks", () => {
    const result = applyReward(makeProgress({ crystals: 10 }), {
      crystals: 5,
      experience: 7,
      unlockLocationId: "b",
      unlockBackgroundId: "bg",
      unlockCharacterId: "npc",
    });
    expect(result).toMatchObject({
      crystals: 15,
      experience: 7,
      unlockedLocationIds: ["b"],
      unlockedBackgroundIds: ["bg"],
      unlockedCharacterIds: ["npc"],
    });
  });

  it("ignores invalid amounts and repeated unlocks", () => {
    const start = makeProgress({ crystals: 10, unlockedLocationIds: ["b"] });
    const result = applyReward(start, { crystals: -50, experience: 0.5, unlockLocationId: "b" });
    expect(result).toEqual(start);
  });
});

describe("claimReward", () => {
  it("uses a fixed key for once-rewards and the date for daily rewards", () => {
    expect(getCycleKey("once", TODAY)).toBe("once");
    expect(getCycleKey("daily", TODAY)).toBe(TODAY);
  });

  it("pays once per cycle", () => {
    const first = claimReward(makeProgress({ crystals: 0 }), "x", "once", { crystals: 10 }, TODAY);
    const second = claimReward(first, "x", "once", { crystals: 10 }, "2027-01-01");
    expect(second.crystals).toBe(10);
  });
});

describe("gifts", () => {
  const daily = { id: "daily", title: "Daily", description: "", cycle: "daily" as const, reward: { crystals: 100 } };
  const once = { id: "once", title: "Once", description: "", cycle: "once" as const, reward: { crystals: 200 } };

  it("daily gifts come back the next day, one-time gifts do not", () => {
    let progress = makeProgress({ crystals: 0 });
    progress = claimGift(claimGift(progress, daily, TODAY), once, TODAY);
    expect(progress.crystals).toBe(300);
    expect(claimGift(progress, daily, TODAY).crystals).toBe(300);

    const tomorrow = "2026-12-17";
    expect(isGiftClaimed(daily, progress, tomorrow)).toBe(false);
    expect(isGiftClaimed(once, progress, tomorrow)).toBe(true);
    expect(claimGift(claimGift(progress, daily, tomorrow), once, tomorrow).crystals).toBe(400);
  });

  it("counts unclaimed gifts", () => {
    expect(countClaimableGifts([daily, once], makeProgress(), TODAY)).toBe(2);
    expect(countClaimableGifts([daily, once], claimGift(makeProgress(), once, TODAY), TODAY)).toBe(1);
  });
});

describe("describeReward", () => {
  it("names crystals and unlocked content", () => {
    const content = makeContent();
    expect(describeReward({ crystals: 40, unlockLocationId: "b" }, content)).toEqual(["+40 crystals", "Unlocks B"]);
  });
});
