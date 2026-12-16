import type { Character } from "../../types";
import { NpcSprite } from "./NpcSprite";

interface NpcLayerProps {
  characters: Character[];
  discoveredIds: string[];
  onSelect: (characterId: string) => void;
}

const IDLE_DELAY_STEP_SECONDS = 0.7;

/** Renders whatever characters it is given. It knows nothing about specific NPCs. */
export function NpcLayer({ characters, discoveredIds, onSelect }: NpcLayerProps) {
  return (
    <div className="npc-layer">
      {characters.map((character, index) => (
        <NpcSprite
          key={character.id}
          character={character}
          isDiscovered={discoveredIds.includes(character.id)}
          idleDelaySeconds={index * IDLE_DELAY_STEP_SECONDS}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
