import type { Background, Character, PlayerProgress } from "../../types";
import { addCrystals } from "../currency/currency";

export const DISCOVERY_CRYSTAL_REWARD = 50;
export const DISCOVERY_EXPERIENCE_REWARD = 20;

export function isCharacterDiscovered(progress: PlayerProgress, characterId: string): boolean {
  return progress.discoveredCharacterIds.includes(characterId);
}

/** A character can be seen once it is visible from the start or has been unlocked. */
export function isCharacterAvailable(character: Character, progress: PlayerProgress): boolean {
  return character.initiallyVisible || progress.unlockedCharacterIds.includes(character.id);
}

/**
 * Marks a character as discovered and pays the one-time reward.
 * Discovering the same character again changes nothing, so rewards cannot be farmed.
 */
export function discoverCharacter(progress: PlayerProgress, characterId: string): PlayerProgress {
  if (isCharacterDiscovered(progress, characterId)) return progress;
  const withDiscovery: PlayerProgress = {
    ...progress,
    discoveredCharacterIds: [...progress.discoveredCharacterIds, characterId],
    experience: progress.experience + DISCOVERY_EXPERIENCE_REWARD,
  };
  return addCrystals(withDiscovery, DISCOVERY_CRYSTAL_REWARD);
}

/** Remembers the furthest dialogue line the player has read. Never moves backwards. */
export function recordDialogueRead(
  progress: PlayerProgress,
  characterId: string,
  linesRead: number,
): PlayerProgress {
  if (!Number.isInteger(linesRead) || linesRead <= 0) return progress;
  if ((progress.dialogueProgress[characterId] ?? 0) >= linesRead) return progress;
  return { ...progress, dialogueProgress: { ...progress.dialogueProgress, [characterId]: linesRead } };
}

/** NPCs standing in the location (and allowed by the background, if it restricts them). */
export function getVisibleCharacters(
  characters: Character[],
  locationId: string,
  background: Background | null,
  progress: PlayerProgress,
): Character[] {
  return characters.filter((character) => {
    if (character.location !== locationId) return false;
    if (!isCharacterAvailable(character, progress)) return false;
    return !background?.npcIds || background.npcIds.includes(character.id);
  });
}

/** Available characters the player has not met yet, used for the notification badge. */
export function countUndiscoveredCharacters(
  characters: Character[],
  progress: PlayerProgress,
): number {
  return characters.filter(
    (character) =>
      isCharacterAvailable(character, progress) && !isCharacterDiscovered(progress, character.id),
  ).length;
}
