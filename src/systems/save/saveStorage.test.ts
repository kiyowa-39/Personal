import { describe, expect, it } from "vitest";
import {
  CURRENT_SAVE_VERSION,
  SAVE_KEY,
  clearSave,
  createDefaultProgress,
  loadProgress,
  parseSave,
  saveProgress,
} from "./saveStorage";

function createFakeStorage(initial: Record<string, string> = {}) {
  const items = new Map(Object.entries(initial));
  return {
    items,
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
}

describe("save and load", () => {
  it("returns defaults when nothing is saved", () => {
    expect(loadProgress(createFakeStorage())).toEqual(createDefaultProgress());
  });

  it("restores saved progress after a reload", () => {
    const storage = createFakeStorage();
    const progress = { ...createDefaultProgress(), crystals: 42, discoveredCharacterIds: ["npc_a"] };
    saveProgress(progress, storage);
    expect(loadProgress(storage)).toEqual(progress);
  });

  it("keeps a backup and uses defaults for corrupted JSON", () => {
    const storage = createFakeStorage({ [SAVE_KEY]: "{not json" });
    expect(loadProgress(storage)).toEqual(createDefaultProgress());
    expect(storage.items.get(`${SAVE_KEY}-backup`)).toBe("{not json");
  });

  it("clears the save", () => {
    const storage = createFakeStorage();
    saveProgress(createDefaultProgress(), storage);
    clearSave(storage);
    expect(storage.getItem(SAVE_KEY)).toBeNull();
  });

  it("works when storage is unavailable", () => {
    expect(loadProgress(null)).toEqual(createDefaultProgress());
    expect(() => saveProgress(createDefaultProgress(), null)).not.toThrow();
  });
});

describe("parseSave validation", () => {
  it("replaces invalid fields with defaults and keeps valid ones", () => {
    const result = parseSave(
      JSON.stringify({
        crystals: -10,
        experience: 80,
        discoveredCharacterIds: ["a", "a", 5, "b"],
        settings: { reducedMotion: "yes", animationQuality: "low" },
      }),
    );
    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    const defaults = createDefaultProgress();
    expect(result.progress.crystals).toBe(defaults.crystals);
    expect(result.progress.experience).toBe(80);
    expect(result.progress.discoveredCharacterIds).toEqual(["a", "b"]);
    expect(result.progress.settings).toEqual({ reducedMotion: false, soundEnabled: true, animationQuality: "low" });
    expect(result.progress.version).toBe(CURRENT_SAVE_VERSION);
  });

  it("upgrades a version 1 save without losing progress", () => {
    const result = parseSave(JSON.stringify({ version: 1, crystals: 900, discoveredCharacterIds: ["a"] }));
    expect(result.status).toBe("ok");
    if (result.status !== "ok") return;
    expect(result.progress.crystals).toBe(900);
    expect(result.progress.discoveredCharacterIds).toEqual(["a"]);
    expect(result.progress.dialogueProgress).toEqual({});
    expect(result.progress.version).toBe(CURRENT_SAVE_VERSION);
  });

  it("keeps valid dialogue progress entries only", () => {
    const result = parseSave(JSON.stringify({ dialogueProgress: { a: 2, b: -1, c: "x" } }));
    expect(result.status === "ok" && result.progress.dialogueProgress).toEqual({ a: 2 });
  });

  it("rejects non-object data", () => {
    expect(parseSave("[]").status).toBe("unreadable");
    expect(parseSave("42").status).toBe("unreadable");
  });

  it("does not load saves from a newer app version", () => {
    expect(parseSave(JSON.stringify({ version: CURRENT_SAVE_VERSION + 1 })).status).toBe("unreadable");
  });
});

describe("upgrading a version 2 save", () => {
  it("keeps all old progress and starts the stage 3 fields empty", () => {
    const version2Save = {
      version: 2,
      playerName: "Guest",
      crystals: 777,
      experience: 40,
      discoveredCharacterIds: ["npc_mika"],
      dialogueProgress: { npc_mika: 2 },
      discoveredObjectIds: ["obj_a"],
      visitedLocationIds: ["school_courtyard"],
      unlockedCharacterIds: [],
      unlockedBackgroundIds: [],
      unlockedLocationIds: ["street"],
      currentLocationId: "street",
      lastBackgroundId: null,
      settings: { reducedMotion: true, animationQuality: "low" },
    };
    const parsed = parseSave(JSON.stringify(version2Save));
    if (parsed.status !== "ok") throw new Error("expected the save to load");
    expect(parsed.progress).toMatchObject({
      version: CURRENT_SAVE_VERSION,
      crystals: 777,
      unlockedLocationIds: ["street"],
      settings: { reducedMotion: true, animationQuality: "low" },
      visitedScreenIds: [],
      claimedRewards: {},
      cardCollection: {},
      totalPulls: 0,
    });
  });

  it("restores claims, cards and daily counters after a reload", () => {
    const storage = createFakeStorage();
    const progress = {
      ...createDefaultProgress(),
      claimedRewards: { "mission:a": "once", "gift:daily": "2026-12-16" },
      cardCollection: { c1: 3 },
      totalPulls: 4,
      visitedScreenIds: ["about"],
      daily: { dateKey: "2026-12-16", activeSeconds: 30, conversations: 2, pulls: 1 },
    };
    saveProgress(progress, storage);
    expect(loadProgress(storage)).toEqual(progress);
  });

  it("repairs invalid stage 3 fields instead of crashing", () => {
    const broken = { ...createDefaultProgress(), claimedRewards: { a: 5 }, cardCollection: { c: -1 }, daily: "oops", totalPulls: "x" };
    const parsed = parseSave(JSON.stringify(broken));
    if (parsed.status !== "ok") throw new Error("expected the save to load");
    expect(parsed.progress.claimedRewards).toEqual({});
    expect(parsed.progress.cardCollection).toEqual({});
    expect(parsed.progress.totalPulls).toBe(0);
    expect(parsed.progress.daily.conversations).toBe(0);
  });
});
