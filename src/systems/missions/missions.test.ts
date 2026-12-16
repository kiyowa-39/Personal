import { describe, expect, it } from "vitest";
import type { Mission } from "../../types";
import { makeContent, makeProgress } from "../testHelpers";
import { addDailyStat, getDateKey } from "./dailyStats";
import { claimMission, countClaimableMissions, getMissionProgress } from "./missions";
import { isActivelyPlaying, IDLE_LIMIT_MS } from "./activeTime";

const TODAY = "2026-12-16";
const TOMORROW = "2026-12-17";
const content = makeContent();

function metricMission(overrides: Partial<Mission> & Pick<Mission, "requirement">): Mission {
  return { id: "m", title: "M", description: "", category: "exploration", reward: { crystals: 50 }, ...overrides };
}

describe("mission progress", () => {
  it("completes on its own when the requirement is met", () => {
    const mission = metricMission({ requirement: { type: "metric", metric: "charactersDiscovered", target: 3 } });
    const before = getMissionProgress(mission, makeProgress({ discoveredCharacterIds: ["a", "b"] }), content, TODAY);
    expect(before).toEqual({ current: 2, target: 3, status: "in_progress" });
    const after = getMissionProgress(mission, makeProgress({ discoveredCharacterIds: ["a", "b", "c"] }), content, TODAY);
    expect(after.status).toBe("claimable");
  });

  it("caps the shown progress at the target", () => {
    const mission = metricMission({ requirement: { type: "metric", metric: "totalPulls", target: 2 } });
    expect(getMissionProgress(mission, makeProgress({ totalPulls: 9 }), content, TODAY).current).toBe(2);
  });

  it('resolves the target "all" from the content data', () => {
    const mission = metricMission({ requirement: { type: "metric", metric: "locationsVisited", target: "all" } });
    expect(getMissionProgress(mission, makeProgress({ visitedLocationIds: ["a"] }), content, TODAY)).toMatchObject({ target: 2 });
    expect(getMissionProgress(mission, makeProgress({ visitedLocationIds: ["a", "b"] }), content, TODAY).status).toBe("claimable");
  });

  it("only counts hidden objects for hidden interaction missions", () => {
    const mission = metricMission({ requirement: { type: "metric", metric: "hiddenObjectsDiscovered", target: 1 } });
    expect(getMissionProgress(mission, makeProgress({ discoveredObjectIds: ["o1"] }), content, TODAY).status).toBe("in_progress");
    expect(getMissionProgress(mission, makeProgress({ discoveredObjectIds: ["o_hidden"] }), content, TODAY).status).toBe("claimable");
  });

  it("counts different cards, not copies", () => {
    const mission = metricMission({ requirement: { type: "metric", metric: "cardsCollected", target: 2 } });
    expect(getMissionProgress(mission, makeProgress({ cardCollection: { c1a: 5 } }), content, TODAY).current).toBe(1);
  });

  it("completes visit missions once the screen was opened", () => {
    const mission = metricMission({ requirement: { type: "visitScreen", screen: "about" } });
    expect(getMissionProgress(mission, makeProgress(), content, TODAY).status).toBe("in_progress");
    expect(getMissionProgress(mission, makeProgress({ visitedScreenIds: ["about"] }), content, TODAY).status).toBe("claimable");
  });
});

describe("claiming mission rewards", () => {
  const mission = metricMission({
    requirement: { type: "metric", metric: "totalPulls", target: 1 },
    reward: { crystals: 50, experience: 10, unlockLocationId: "b" },
  });

  it("pays the reward and applies unlocks", () => {
    const claimed = claimMission(makeProgress({ totalPulls: 1, crystals: 0 }), mission, content, TODAY);
    expect(claimed.crystals).toBe(50);
    expect(claimed.experience).toBe(10);
    expect(claimed.unlockedLocationIds).toEqual(["b"]);
    expect(getMissionProgress(mission, claimed, content, TODAY).status).toBe("claimed");
  });

  it("cannot be claimed before the requirement is met", () => {
    const progress = makeProgress({ totalPulls: 0 });
    expect(claimMission(progress, mission, content, TODAY)).toBe(progress);
  });

  it("cannot be claimed twice", () => {
    const once = claimMission(makeProgress({ totalPulls: 1, crystals: 0 }), mission, content, TODAY);
    const twice = claimMission(once, mission, content, TODAY);
    expect(twice).toBe(once);
    expect(twice.crystals).toBe(50);
  });

  it("stays claimed on later days for one-time missions", () => {
    const once = claimMission(makeProgress({ totalPulls: 1 }), mission, content, TODAY);
    expect(getMissionProgress(mission, once, content, TOMORROW).status).toBe("claimed");
  });

  it("counts claimable missions for the notification badge", () => {
    const missions = [mission, metricMission({ id: "other", requirement: { type: "metric", metric: "totalPulls", target: 5 } })];
    expect(countClaimableMissions(missions, makeProgress({ totalPulls: 1 }), content, TODAY)).toBe(1);
  });
});

describe("daily missions", () => {
  const daily = metricMission({
    id: "daily",
    category: "daily",
    requirement: { type: "metric", metric: "dailyConversations", target: 2 },
  });

  it("track today's counters", () => {
    let progress = makeProgress();
    progress = addDailyStat(progress, "conversations", 1, TODAY);
    expect(getMissionProgress(daily, progress, content, TODAY).status).toBe("in_progress");
    progress = addDailyStat(progress, "conversations", 1, TODAY);
    expect(getMissionProgress(daily, progress, content, TODAY).status).toBe("claimable");
  });

  it("reset when the day changes and can be claimed again", () => {
    let progress = addDailyStat(makeProgress({ crystals: 0 }), "conversations", 2, TODAY);
    progress = claimMission(progress, daily, content, TODAY);
    expect(progress.crystals).toBe(50);
    expect(getMissionProgress(daily, progress, content, TODAY).status).toBe("claimed");

    // The next day: yesterday's counter and claim no longer apply.
    expect(getMissionProgress(daily, progress, content, TOMORROW)).toEqual({ current: 0, target: 2, status: "in_progress" });
    progress = addDailyStat(progress, "conversations", 2, TOMORROW);
    expect(progress.daily).toMatchObject({ dateKey: TOMORROW, conversations: 2 });
    progress = claimMission(progress, daily, content, TOMORROW);
    expect(progress.crystals).toBe(100);
  });

  it("cannot be claimed twice on the same day", () => {
    const ready = addDailyStat(makeProgress({ crystals: 0 }), "conversations", 2, TODAY);
    const claimedTwice = claimMission(claimMission(ready, daily, content, TODAY), daily, content, TODAY);
    expect(claimedTwice.crystals).toBe(50);
  });
});

describe("daily stats helpers", () => {
  it("formats the local date with zero padding", () => {
    expect(getDateKey(new Date(2026, 0, 5))).toBe("2026-01-05");
  });

  it("ignores invalid amounts", () => {
    const progress = makeProgress();
    expect(addDailyStat(progress, "pulls", 0, TODAY)).toBe(progress);
    expect(addDailyStat(progress, "pulls", -1, TODAY)).toBe(progress);
    expect(addDailyStat(progress, "pulls", 1.5, TODAY)).toBe(progress);
  });
});

describe("active time", () => {
  it("counts only a visible tab with recent input", () => {
    expect(isActivelyPlaying({ isTabVisible: true, msSinceLastInput: 1000 })).toBe(true);
    expect(isActivelyPlaying({ isTabVisible: false, msSinceLastInput: 1000 })).toBe(false);
    expect(isActivelyPlaying({ isTabVisible: true, msSinceLastInput: IDLE_LIMIT_MS })).toBe(false);
  });

  it("adds active seconds to today's counters", () => {
    const progress = addDailyStat(makeProgress(), "activeSeconds", 5, TODAY);
    const mission = metricMission({ category: "daily", requirement: { type: "metric", metric: "dailyActiveSeconds", target: 10 } });
    expect(getMissionProgress(mission, progress, content, TODAY).current).toBe(5);
  });
});
