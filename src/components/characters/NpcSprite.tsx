import type { CSSProperties } from "react";
import type { Character } from "../../types";
import { CharacterImage } from "./CharacterImage";

interface NpcSpriteProps {
  character: Character;
  isDiscovered: boolean;
  /** Spreads the idle animations so NPCs do not move in sync. */
  idleDelaySeconds: number;
  onSelect: (characterId: string) => void;
}

export function NpcSprite({ character, isDiscovered, idleDelaySeconds, onSelect }: NpcSpriteProps) {
  const { x, y, scale } = character.position;

  const style = {
    left: `${x}%`,
    top: `${y}%`,
    "--npc-scale": scale,
    "--idle-delay": `${idleDelaySeconds}s`,
    zIndex: Math.round(y),
  } as CSSProperties;

  return (
    <button
      type="button"
      className="npc"
      style={style}
      onClick={() => onSelect(character.id)}
      aria-label={`Talk to ${character.name}`}
    >
      <span className="npc__body">
        <CharacterImage character={character} className="npc__image" />
      </span>
      {!isDiscovered && <span className="npc__new-tag">NEW!</span>}
    </button>
  );
}
