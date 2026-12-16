import { useCallback, useEffect, useState } from "react";

interface DialogBoxProps {
  speakerName: string;
  lines: string[];
  onClose: () => void;
  /** Called each time a line appears, with its index. */
  onLineShown?: (lineIndex: number) => void;
}

/** Accessible visual-novel dialogue. Progress is explicit; clicking outside never skips a line. */
export function DialogBox({ speakerName, lines, onClose, onLineShown }: DialogBoxProps) {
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
      <section className="dialog-box" role="dialog" aria-modal="true" aria-label={`Dialogue with ${speakerName}`}>
        <span className="dialog-box__speaker">{speakerName}</span>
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
