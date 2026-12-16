import type { ReactNode } from "react";
import { NotificationBadge } from "./NotificationBadge";

interface IconButtonProps {
  label: string;
  onClick: () => void;
  children: ReactNode;
  hasBadge?: boolean;
  className?: string;
}

export function IconButton({ label, onClick, children, hasBadge = false, className = "" }: IconButtonProps) {
  return (
    <button type="button" className={`icon-button ${className}`} aria-label={label} title={label} onClick={onClick}>
      {children}
      <NotificationBadge visible={hasBadge} />
    </button>
  );
}
