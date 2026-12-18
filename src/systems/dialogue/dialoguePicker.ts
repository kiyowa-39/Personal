import type { Character } from "../../types";

/** A stable, non-cryptographic hash so daily dialogue choices stay deterministic across reloads. */
function hashString(text: string): number {
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Every dialogue set a character can say, including the base dialogue. */
export function getDialogueSets(character: Character): string[][] {
  const sets = [character.dialogue, ...(character.dialogueSets ?? [])].filter(
    (set) => Array.isArray(set) && set.length > 0,
  );
  return sets.length > 0 ? sets : [["..."]];
}

interface PickDialogueOptions {
  /** Local calendar day, e.g. "2026-12-17". */
  dateKey: string;
  /** The visitor's conversation counter for today. Every new talk moves it forward by one. */
  conversationCount: number;
  /** True once the visitor has read the whole base dialogue at least once. */
  hasReadIntro: boolean;
  /** Indices of dialogue sets this character has already shown today. */
  seenIndices?: number[];
}

export interface DialoguePick {
  lines: string[];
  /** Index inside getDialogueSets(character), or -1 when the base intro was used. */
  index: number;
}

/**
 * Picks a dialogue set for a talk without ever repeating on the same day.
 * The first meeting uses the base dialogue, and that intro is never cycled back in afterwards.
 * After that, the daily seed decides where to start in the extra pool and the picker skips every
 * index already seen today. Only once the entire pool has been exhausted does it start over.
 */
export function pickCharacterDialogueSet(
  character: Character,
  { dateKey, conversationCount, hasReadIntro, seenIndices = [] }: PickDialogueOptions,
): DialoguePick {
  const base = character.dialogue.length > 0 ? character.dialogue : ["..."];
  if (!hasReadIntro) return { lines: base, index: -1 };

  const sets = getDialogueSets(character);
  // Index 0 is the base intro. Once it has been read it stays out of the rotation.
  const extraCount = sets.length - 1;
  if (extraCount <= 0) return { lines: base, index: -1 };

  const seen = new Set(
    seenIndices.filter((index) => Number.isInteger(index) && index > 0 && index < sets.length),
  );
  const dailySeed = hashString(`${character.id}|${dateKey}`);
  const step = Math.max(0, Math.floor(conversationCount));
  const startOffset = (dailySeed + step) % extraCount;

  for (let offset = 0; offset < extraCount; offset += 1) {
    const index = 1 + ((startOffset + offset) % extraCount);
    if (!seen.has(index)) return { lines: sets[index], index };
  }
  // Every extra set has been seen today: begin a fresh cycle from the same daily starting point.
  const index = 1 + startOffset;
  return { lines: sets[index], index };
}

/** Convenience wrapper for callers that only need the lines. */
export function pickCharacterDialogue(character: Character, options: PickDialogueOptions): string[] {
  return pickCharacterDialogueSet(character, options).lines;
}
