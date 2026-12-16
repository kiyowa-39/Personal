import { useEffect } from "react";
import type { Card } from "../../types";
import { CardImage } from "./CardImage";
import { RarityStars } from "./CardTile";

interface CardDetailDialogProps {
  card: Card;
  copies: number;
  characterName?: string;
  onClose: () => void;
}

/** Focused card preview opened from the collection archive. */
export function CardDetailDialog({ card, copies, characterName, onClose }: CardDetailDialogProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div className="card-detail-backdrop" onClick={onClose}>
      <section
        className="card-detail"
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="card-detail__close" onClick={onClose} aria-label="Close card details" autoFocus>
          ×
        </button>
        <div className={`card-detail__art card-detail__art--rarity-${card.rarity}`}>
          <CardImage card={card} className="card-detail__image" />
          {copies === 0 && <span className="card-detail__unknown">NOT OBTAINED</span>}
        </div>
        <div className="card-detail__info">
          <p className="card-detail__eyebrow">MEMBER CARD · {card.rarity}★</p>
          <h2 id="card-detail-title">{card.name}</h2>
          <RarityStars rarity={card.rarity} />
          <dl className="card-detail__metadata">
            <div><dt>Character</dt><dd>{characterName ?? "—"}</dd></div>
            <div><dt>Copies</dt><dd>{copies}</dd></div>
            <div><dt>Archive status</dt><dd>{copies > 0 ? "Obtained" : "Not obtained"}</dd></div>
          </dl>
          <p className="card-detail__hint">
            {copies > 0
              ? "This card is part of your collection. Duplicate copies are counted here."
              : "This card has not appeared in your collection yet. Try a banner that includes it."}
          </p>
        </div>
      </section>
    </div>
  );
}
