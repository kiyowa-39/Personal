import type { DailyStats, PlayerProgress, Settings } from "../../types";
import { createEmptyDailyStats } from "../missions/dailyStats";

/**
 * Save file layout (stored as JSON under SAVE_KEY):
 *   version                 save format number, see migrateSave()
 *   playerName, crystals, experience
 *   discoveredCharacterIds  characters the player has talked to (archive)
 *   dialogueProgress        lines read per character id (archive dialogue history)
 *   discoveredObjectIds     interactive objects the player has clicked
 *   visitedLocationIds      locations the player has been to
 *   unlocked*Ids            content unlocked on top of "unlockedByDefault"
 *   currentLocationId       where the player is standing
 *   lastBackgroundId        used to avoid repeating the same background on refresh
 *   visitedScreenIds        screens opened at least once (for "visit" missions)
 *   claimedRewards          claim id -> cycle key ("once" or a date), see systems/rewards
 *   cardCollection          copies owned per card id
 *   totalPulls              gacha pulls made in total
 *   daily                   counters that reset each local day (dateKey says which day they belong to)
 *   preferredBackgroundIds  background pinned per location in Settings
 *   readArticleIds          articles read to the end
 *   settings                reducedMotion, animationQuality, soundEnabled
 */
export const SAVE_KEY = "sekai-portfolio-save";
const CORRUPT_BACKUP_KEY = `${SAVE_KEY}-backup`;
export const CURRENT_SAVE_VERSION = 4;

type SaveStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

const DEFAULT_SETTINGS: Settings = { reducedMotion: false, animationQuality: "high", soundEnabled: true };

export function createDefaultProgress(): PlayerProgress {
  return {
    version: CURRENT_SAVE_VERSION,
    playerName: "Guest",
    crystals: 300,
    experience: 0,
    discoveredCharacterIds: [],
    dialogueProgress: {},
    discoveredObjectIds: [],
    visitedLocationIds: [],
    unlockedCharacterIds: [],
    unlockedBackgroundIds: [],
    unlockedLocationIds: [],
    currentLocationId: null,
    lastBackgroundId: null,
    preferredBackgroundIds: {},
    readArticleIds: [],
    visitedScreenIds: [],
    claimedRewards: {},
    cardCollection: {},
    totalPulls: 0,
    daily: createEmptyDailyStats(""),
    settings: { ...DEFAULT_SETTINGS },
  };
}

// ---- field readers: each one falls back to a safe value instead of throwing ----

function readStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((item): item is string => typeof item === "string"))];
}

function readCount(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : fallback;
}

function readCountMap(value: unknown): Record<string, number> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const entries = Object.entries(value).filter(
    (entry): entry is [string, number] => readCount(entry[1], -1) >= 0,
  );
  return Object.fromEntries(entries);
}

function readStringMap(value: unknown): Record<string, string> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  const entries = Object.entries(value).filter(
    (entry): entry is [string, string] => typeof entry[1] === "string",
  );
  return Object.fromEntries(entries);
}

function readDailyStats(value: unknown): DailyStats {
  const source = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  return {
    dateKey: typeof source.dateKey === "string" ? source.dateKey : "",
    activeSeconds: readCount(source.activeSeconds, 0),
    conversations: readCount(source.conversations, 0),
    pulls: readCount(source.pulls, 0),
  };
}

function readOptionalString(value: unknown): string | null {
  return typeof value === "string" && value.length > 0 ? value : null;
}

function readSettings(value: unknown): Settings {
  const source = typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
  return {
    soundEnabled:
      typeof source.soundEnabled === "boolean" ? source.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
    reducedMotion:
      typeof source.reducedMotion === "boolean" ? source.reducedMotion : DEFAULT_SETTINGS.reducedMotion,
    animationQuality:
      source.animationQuality === "low" || source.animationQuality === "high"
        ? source.animationQuality
        : DEFAULT_SETTINGS.animationQuality,
  };
}

/**
 * Upgrades older save versions to the current layout, one step at a time.
 * When the layout changes: bump CURRENT_SAVE_VERSION and add a `case` here.
 * Returns null for saves from a newer app version, which must not be overwritten.
 */
function migrateSave(data: Record<string, unknown>): Record<string, unknown> | null {
  const version = typeof data.version === "number" ? data.version : 1;
  if (version > CURRENT_SAVE_VERSION) return null;
  // Version 1 -> 2 added dialogueProgress, discoveredObjectIds and visitedLocationIds.
  // Version 2 -> 3 added visitedScreenIds, claimedRewards, cardCollection, totalPulls and daily.
  // Version 3 -> 4 added preferredBackgroundIds, readArticleIds and settings.soundEnabled.
  // The field readers below default missing fields, so no data needs rewriting.
  return data;
}

export type ParsedSave =
  | { status: "ok"; progress: PlayerProgress }
  | { status: "empty" }
  | { status: "unreadable" };

export function parseSave(rawText: string | null): ParsedSave {
  if (rawText === null) return { status: "empty" };

  let data: unknown;
  try {
    data = JSON.parse(rawText);
  } catch {
    return { status: "unreadable" };
  }
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return { status: "unreadable" };
  }

  const migrated = migrateSave(data as Record<string, unknown>);
  if (!migrated) return { status: "unreadable" };

  const defaults = createDefaultProgress();
  return {
    status: "ok",
    progress: {
      version: CURRENT_SAVE_VERSION,
      playerName: readOptionalString(migrated.playerName) ?? defaults.playerName,
      crystals: readCount(migrated.crystals, defaults.crystals),
      experience: readCount(migrated.experience, defaults.experience),
      discoveredCharacterIds: readStringList(migrated.discoveredCharacterIds),
      dialogueProgress: readCountMap(migrated.dialogueProgress),
      discoveredObjectIds: readStringList(migrated.discoveredObjectIds),
      visitedLocationIds: readStringList(migrated.visitedLocationIds),
      unlockedCharacterIds: readStringList(migrated.unlockedCharacterIds),
      unlockedBackgroundIds: readStringList(migrated.unlockedBackgroundIds),
      unlockedLocationIds: readStringList(migrated.unlockedLocationIds),
      currentLocationId: readOptionalString(migrated.currentLocationId),
      lastBackgroundId: readOptionalString(migrated.lastBackgroundId),
      preferredBackgroundIds: readStringMap(migrated.preferredBackgroundIds),
      readArticleIds: readStringList(migrated.readArticleIds),
      visitedScreenIds: readStringList(migrated.visitedScreenIds),
      claimedRewards: readStringMap(migrated.claimedRewards),
      cardCollection: readCountMap(migrated.cardCollection),
      totalPulls: readCount(migrated.totalPulls, 0),
      daily: readDailyStats(migrated.daily),
      settings: readSettings(migrated.settings),
    },
  };
}

/** Browsers can block storage (private mode, disabled cookies), so access is always guarded. */
function getBrowserStorage(): SaveStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * Loads progress. An unreadable save is copied to a backup key before defaults are used,
 * so a bad parse never silently destroys data.
 */
export function loadProgress(storage: SaveStorage | null = getBrowserStorage()): PlayerProgress {
  if (!storage) return createDefaultProgress();

  let rawText: string | null = null;
  try {
    rawText = storage.getItem(SAVE_KEY);
  } catch {
    return createDefaultProgress();
  }

  const parsed = parseSave(rawText);
  if (parsed.status === "ok") return parsed.progress;
  if (parsed.status === "unreadable" && rawText !== null) {
    try {
      storage.setItem(CORRUPT_BACKUP_KEY, rawText);
    } catch {
      // Nothing more can be done if storage is full or blocked.
    }
    console.warn("[save] Save data was unreadable. A backup was kept and defaults are used.");
  }
  return createDefaultProgress();
}

export function saveProgress(
  progress: PlayerProgress,
  storage: SaveStorage | null = getBrowserStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(progress));
  } catch (error) {
    console.warn("[save] Could not write save data.", error);
  }
}

export function clearSave(storage: SaveStorage | null = getBrowserStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(SAVE_KEY);
  } catch (error) {
    console.warn("[save] Could not clear save data.", error);
  }
}
