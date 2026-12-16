import { useEffect } from "react";
import { useProgress } from "../state/ProgressContext";
import { isActivelyPlaying } from "../systems/missions/activeTime";

const TICK_MS = 1000;
/** Seconds are collected locally and saved in batches, so the save is not rewritten every second. */
const SECONDS_PER_SAVE = 5;
const INPUT_EVENTS = ["pointerdown", "pointermove", "keydown", "touchstart", "wheel"] as const;

/**
 * Counts seconds the player is really playing (tab visible, recent input) for "explore for N minutes" missions.
 * Call it once, near the root of the app.
 */
export function useActiveTime() {
  const { addActiveSeconds } = useProgress();

  useEffect(() => {
    let lastInputAt = Date.now();
    let pendingSeconds = 0;

    const flush = () => {
      if (pendingSeconds === 0) return;
      addActiveSeconds(pendingSeconds);
      pendingSeconds = 0;
    };
    const markInput = () => {
      lastInputAt = Date.now();
    };
    const tick = () => {
      const isActive = isActivelyPlaying({
        isTabVisible: document.visibilityState === "visible",
        msSinceLastInput: Date.now() - lastInputAt,
      });
      if (!isActive) return;
      pendingSeconds += 1;
      if (pendingSeconds >= SECONDS_PER_SAVE) flush();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") flush();
    };

    const timer = window.setInterval(tick, TICK_MS);
    for (const eventName of INPUT_EVENTS) window.addEventListener(eventName, markInput, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      flush(); // Seconds counted since the last save are kept when the app unmounts.
      window.clearInterval(timer);
      for (const eventName of INPUT_EVENTS) window.removeEventListener(eventName, markInput);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [addActiveSeconds]);
}
