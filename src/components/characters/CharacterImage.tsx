import { useState } from "react";
import type { Character } from "../../types";
import { assetUrl } from "../../utils/assetPath";

interface CharacterImageProps {
  character: Character;
  className?: string;
}

/** Character sprite that shows the first letter of the name if the image is missing. */
export function CharacterImage({ character, className = "" }: CharacterImageProps) {
  const [hasImageError, setHasImageError] = useState(false);

  if (hasImageError) {
    return <span className={`character-fallback ${className}`}>{character.name.charAt(0)}</span>;
  }
  return (
    <img
      className={`${className} ${character.pixelated ? "character-image--pixelated" : ""}`}
      src={assetUrl(character.sprite)}
      alt=""
      draggable={false}
      onError={() => setHasImageError(true)}
    />
  );
}
