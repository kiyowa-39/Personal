import type { ReactNode } from "react";
import { useRipple } from "../../hooks/useRipple";
import { NotificationBadge } from "./NotificationBadge";

interface IconButtonProps {
  label: string;
  onClick: () => void;
  children: ReactNode;
  hasBadge?: boolean;
  pressed?: boolean;
  className?: string;
}

export function IconButton({
  label,
  onClick,
  children,
  hasBadge = false,
  pressed,
  className = "",
}: IconButtonProps) {
  const { ripples, trigger, finish } = useRipple();
  const ripple = ripples.button;

  return (
    <button
      type="button"
      className={`icon-button ${className}`}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      onClick={() => {
        trigger("button");
        onClick();
      }}
    >
      {children}
      <NotificationBadge visible={hasBadge} />
      {ripple !== undefined && (
        <span key={ripple} className="click-ripple" aria-hidden="true" onAnimationEnd={() => finish("button", ripple)} />
      )}
    </button>
  );
}
