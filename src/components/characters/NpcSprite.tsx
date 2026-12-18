import type { CSSProperties } from "react";
import type { Character } from "../../types";
import type { NpcActorState } from "../../systems/npc/npcMotion";
import { CharacterImage } from "./CharacterImage";
import { SpeechBubble } from "./SpeechBubble";

interface NpcSpriteProps {
  character: Character;
  actor: NpcActorState;
  isDiscovered: boolean;
  reducedMotion: boolean;
  onSelect: (characterId: string) => void;
}

export function NpcSprite({ character, actor, isDiscovered, reducedMotion, onSelect }: NpcSpriteProps) {
  const { scale } = character.position;
  const transition = reducedMotion
    ? undefined
    : `left ${actor.moveMs}ms linear, top ${actor.moveMs}ms linear`;

  const style = {
    left: `${actor.x}%`,
    top: `${actor.y}%`,
    "--npc-scale": scale,
    zIndex: Math.round(actor.y),
    transition,
  } as CSSProperties;

  const facingClass = actor.facing < 0 ? "npc--left" : "npc--right";
  // The supplied sprites face right by default, so the CSS mirrors them while walking left.
  const hidden = actor.phase === "exiting";

  return (
    <button
      type="button"
      className={`npc npc--${actor.phase} ${facingClass}`}
      style={style}
      onClick={() => {
        if (!hidden) onSelect(character.id);
      }}
      aria-label={`Talk to ${character.name}`}
      aria-hidden={hidden || undefined}
      tabIndex={hidden ? -1 : 0}
    >
      {actor.bubble && <SpeechBubble text={actor.bubble} />}
      <span className="npc__body">
        <span className="npc__flip">
          <CharacterImage character={character} className="npc__image" />
        </span>
      </span>
      {!isDiscovered && <span className="npc__new-tag">NEW!</span>}
    </button>
  );
}
