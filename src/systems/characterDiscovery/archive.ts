import type { Character, PlayerProgress } from "../../types";
import { isCharacterAvailable, isCharacterDiscovered } from "./discovery";

export interface ArchiveEntry {
  character: Character;
  isDiscovered: boolean;
  /** Dialogue lines the player has already read, in order. */
  linesRead: string[];
}

/** Builds the archive from character data: every available character, discovered or not. */
export function getArchiveEntries(characters: Character[], progress: PlayerProgress): ArchiveEntry[] {
  return characters
    .filter((character) => isCharacterAvailable(character, progress))
    .map((character) => {
      const isDiscovered = isCharacterDiscovered(progress, character.id);
      const readCount = progress.dialogueProgress[character.id] ?? 0;
      return {
        character,
        isDiscovered,
        linesRead: isDiscovered ? character.dialogue.slice(0, readCount) : [],
      };
    });
}
