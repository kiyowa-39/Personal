import { useEffect } from "react";
interface ConfirmDialogProps {
  title: string;
  message: string;
  confirmLabel: string;
  /** "danger" (red) for destructive actions, "primary" for ordinary confirmations. */
  confirmTone?: "danger" | "primary";
  onConfirm: () => void;
  onCancel: () => void;
}

/** Modal used before destructive actions. */
export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  confirmTone = "danger",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        onCancel();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel]);

  return (
    <div className="modal-backdrop" onClick={onCancel}>
      <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="confirm-dialog-title" aria-describedby="confirm-dialog-message" onClick={(event) => event.stopPropagation()}>
        <h2 className="modal__title" id="confirm-dialog-title">{title}</h2>
        <p className="modal__message" id="confirm-dialog-message">{message}</p>
        <div className="modal__actions">
          <button type="button" className="button" autoFocus onClick={onCancel}>
            Cancel
          </button>
          <button type="button" className={`button ${confirmTone === "danger" ? "button--danger" : "button--primary"}`} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
