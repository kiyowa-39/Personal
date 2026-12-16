import { useState } from "react";
import type { Card } from "../../types";
import { assetUrl } from "../../utils/assetPath";

/** Card artwork. A coloured block with the card's initial is shown if the image is missing. */
export function CardImage({ card, className = "" }: { card: Card; className?: string }) {
  const [hasImageError, setHasImageError] = useState(false);

  if (hasImageError) {
    return (
      <span className={`card-fallback card-fallback--rarity-${card.rarity} ${className}`}>{card.name.charAt(0)}</span>
    );
  }
  return (
    <img className={className} src={assetUrl(card.image)} alt="" draggable={false} onError={() => setHasImageError(true)} />
  );
}
