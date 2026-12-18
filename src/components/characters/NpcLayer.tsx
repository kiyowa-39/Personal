import type { NpcView } from "../../screens/home/useNpcDirector";
import { NpcSprite } from "./NpcSprite";

interface NpcLayerProps {
  views: NpcView[];
  discoveredIds: string[];
  reducedMotion: boolean;
  onSelect: (characterId: string) => void;
}

/** Renders whatever characters and actor positions it is given. It knows nothing about specific NPCs. */
export function NpcLayer({ views, discoveredIds, reducedMotion, onSelect }: NpcLayerProps) {
  return (
    <div className="npc-layer">
      {views.map(({ character, actor }) => (
        <NpcSprite
          key={character.id}
          character={character}
          actor={actor}
          isDiscovered={discoveredIds.includes(character.id)}
          reducedMotion={reducedMotion}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
