import { useEffect, useState } from "react";
import { CardTile } from "../../components/gacha/CardTile";
import { playSound } from "../../systems/audio/sound";
import type { PullResult } from "../../systems/gacha/gacha";

const BURST_DURATION_MS = 1200;
const REVEAL_STEP_MS = 120;

interface PullResultsProps {
  results: PullResult[];
  /** Skips the opening animation. */
  reducedMotion: boolean;
  onClose: () => void;
}

/** Full-screen pull animation followed by the drawn cards. Clicking during the animation skips it. */
export function PullResults({ results, reducedMotion, onClose }: PullResultsProps) {
  const [isRevealed, setIsRevealed] = useState(reducedMotion);
  const bestRarity = Math.max(...results.map((result) => result.card.rarity));

  useEffect(() => {
    if (isRevealed) return;
    const timer = window.setTimeout(() => setIsRevealed(true), BURST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [isRevealed]);

  useEffect(() => {
    if (isRevealed) playSound("reveal");
  }, [isRevealed]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        onClose();
      } else if (!isRevealed && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        event.stopImmediatePropagation();
        setIsRevealed(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isRevealed, onClose]);

  const newCount = results.filter((result) => result.isNew).length;

  return (
    <div className="pull-overlay" role="dialog" aria-modal="true" aria-label="Pull results" onClick={() => !isRevealed && setIsRevealed(true)}>
      {!isRevealed ? (
        <div className={`pull-burst pull-burst--rarity-${bestRarity}`} aria-live="polite">
          <span className="pull-burst__star">★</span>
          <span className="pull-burst__text">Drawing...</span>
        </div>
      ) : (
        <div className="pull-results">
          <h2 className="pull-results__title">
            {results.length === 1 ? "You got a card!" : `${results.length} cards drawn`}
            {newCount > 0 && <span className="pull-results__new-count"> {newCount} new</span>}
          </h2>
          <ul className={`pull-results__grid ${results.length === 1 ? "pull-results__grid--single" : ""}`}>
            {results.map((result, index) => (
              // A ten-pull can contain the same card twice, so the position is part of the key.
              <li key={`${index}-${result.card.id}`}>
                <CardTile
                  card={result.card}
                  isNew={result.isNew}
                  revealDelayMs={reducedMotion ? undefined : index * REVEAL_STEP_MS}
                />
              </li>
            ))}
          </ul>
          <button type="button" className="button button--primary" onClick={onClose}>
            OK
          </button>
        </div>
      )}
    </div>
  );
}
