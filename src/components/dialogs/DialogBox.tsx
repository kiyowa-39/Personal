import { useCallback, useEffect, useState } from "react";
import type { ReactionStyle } from "../../types";
import { assetUrl } from "../../utils/assetPath";

/** A character's speaking sprite: a reaction GIF when available, otherwise a normal image animated with CSS. */
export interface DialogueReaction {
  image: string;
  style: ReactionStyle;
  /** True when `image` is an animated GIF; still images get a larger canvas in the bubble. */
  isGif: boolean;
}

interface DialogBoxProps {
  speakerName: string;
  lines: string[];
  onClose: () => void;
  /** Called each time a line appears, with its index. */
  onLineShown?: (lineIndex: number) => void;
  /** Optional character reaction shown above the box while the character speaks. */
  reaction?: DialogueReaction;
}

/** Accessible visual-novel dialogue. Progress is explicit; clicking outside never skips a line. */
export function DialogBox({ speakerName, lines, onClose, onLineShown, reaction }: DialogBoxProps) {
  const [lineIndex, setLineIndex] = useState(0);
  const safeLineIndex = Math.min(lineIndex, Math.max(lines.length - 1, 0));
  const isLastLine = safeLineIndex >= lines.length - 1;

  useEffect(() => {
    onLineShown?.(safeLineIndex);
  }, [safeLineIndex, onLineShown]);

  const advance = useCallback(() => {
    if (isLastLine) onClose();
    else setLineIndex((current) => current + 1);
  }, [isLastLine, onClose]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        onClose();
      } else if (event.key === "Enter" || event.key === " ") {
        const target = event.target;
        if (target instanceof HTMLElement && target.closest("button, a, input, textarea, select")) return;
        event.preventDefault();
        advance();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [advance, onClose]);

  return (
    <div className="dialog-backdrop">
      <section
        className={`dialog-box ${reaction ? "dialog-box--with-reaction" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={`Dialogue with ${speakerName}`}
      >
        {reaction && (
          <div
            className={`dialog-reaction dialog-reaction--${reaction.style} ${reaction.isGif ? "dialog-reaction--gif" : "dialog-reaction--still"}`}
            aria-hidden="true"
          >
            <span className="dialog-reaction__ring" />
            <span className="dialog-reaction__sticker" key={`${reaction.image}-${safeLineIndex}`}>
              <img src={assetUrl(reaction.image)} alt="" draggable={false} />
            </span>
          </div>
        )}
        <span className="dialog-box__speaker">
          <span className="dialog-box__speaker-inner">{speakerName}</span>
        </span>
        <p className="dialog-box__line" aria-live="polite">
          {lines[safeLineIndex] ?? "..."}
        </p>
        <div className="dialog-box__actions">
          <button type="button" className="dialog-box__close" onClick={onClose} aria-label="Close dialogue">
            ×
          </button>
          <button type="button" className="dialog-box__advance" onClick={advance}>
            {isLastLine ? "Close" : "Next"} <span aria-hidden="true">▼</span>
          </button>
        </div>
      </section>
    </div>
  );
}
