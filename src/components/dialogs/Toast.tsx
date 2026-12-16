import { useEffect } from "react";

const TOAST_DURATION_MS = 3200;

interface ToastProps {
  message: string;
  onDone: () => void;
}

export function Toast({ message, onDone }: ToastProps) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [message, onDone]);

  return (
    <div className="toast" role="status">
      {message}
    </div>
  );
}
