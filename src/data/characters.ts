import type { Character } from "../types";
import characterJson from "../content/characters.json";

/**
 * Every NPC and archive profile lives in src/content/characters.json.
 * Edit dialogues, chatter, positions and descriptions there in the GitHub repository.
 */
export const characterData = characterJson as Character[];
