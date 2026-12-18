import { useCallback, useState } from "react";

/**
 * Tracks a short-lived ripple key per trigger id, so a click can replay an expanding
 * ring animation even when the same button is pressed repeatedly.
 */
export function useRipple() {
  const [ripples, setRipples] = useState<Record<string, number>>({});

  const trigger = useCallback((id: string) => {
    setRipples((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
  }, []);

  const finish = useCallback((id: string, key: number) => {
    setRipples((current) => {
      if (current[id] !== key) return current;
      const next = { ...current };
      delete next[id];
      return next;
    });
  }, []);

  return { ripples, trigger, finish };
}
