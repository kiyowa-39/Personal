import type { PlayerProgress } from "../../types";

type UnlockListKey = "unlockedCharacterIds" | "unlockedBackgroundIds" | "unlockedLocationIds";

function addToList(progress: PlayerProgress, key: UnlockListKey, id: string): PlayerProgress {
  if (progress[key].includes(id)) return progress;
  return { ...progress, [key]: [...progress[key], id] };
}

export const unlockCharacter = (progress: PlayerProgress, id: string) =>
  addToList(progress, "unlockedCharacterIds", id);

export const unlockBackground = (progress: PlayerProgress, id: string) =>
  addToList(progress, "unlockedBackgroundIds", id);

export const unlockLocation = (progress: PlayerProgress, id: string) =>
  addToList(progress, "unlockedLocationIds", id);
