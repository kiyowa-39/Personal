import type { Card, Rarity } from "../../types";
import { CardImage } from "./CardImage";

export function RarityStars({ rarity }: { rarity: Rarity }) {
  return (
    <span className="rarity-stars" aria-label={`${rarity} star`}>
      {"★".repeat(rarity)}
    </span>
  );
}

interface CardTileProps {
  card: Card;
  /** How many copies the player owns. Shown as "x2" when above one. */
  copies?: number;
  isNew?: boolean;
  /** Dark silhouette with "???" for cards the player does not own yet. */
  isHidden?: boolean;
  /** Delay before the reveal animation starts, so a ten-pull appears card by card. */
  revealDelayMs?: number;
}

/** One card in the result screen and the collection. */
export function CardTile({ card, copies = 1, isNew = false, isHidden = false, revealDelayMs }: CardTileProps) {
  const style = revealDelayMs === undefined ? undefined : { animationDelay: `${revealDelayMs}ms` };
  return (
    <div
      className={`card-tile card-tile--rarity-${card.rarity} ${isHidden ? "card-tile--hidden" : ""} ${revealDelayMs === undefined ? "" : "card-tile--reveal"}`}
      style={style}
    >
      <CardImage card={card} className="card-tile__image" />
      {isNew && <span className="card-tile__new">NEW</span>}
      {copies > 1 && !isHidden && <span className="card-tile__copies">x{copies}</span>}
      <span className="card-tile__footer">
        {isHidden ? (
          <span className="card-tile__name">???</span>
        ) : (
          <>
            <RarityStars rarity={card.rarity} />
            <span className="card-tile__name">{card.name}</span>
          </>
        )}
      </span>
    </div>
  );
}
