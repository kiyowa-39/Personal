import { useEffect, useRef, useState } from "react";
import { gameContent } from "../../data";
import { useProgress } from "../../state/ProgressContext";
import { isBackgroundUnlocked, selectBackground } from "../../systems/backgrounds/selectBackground";
import type { Background, PlayerProgress } from "../../types";

function pickBackgroundId(
  locationId: string | null,
  progress: PlayerProgress,
  previousBackgroundId: string | null,
): string | null {
  if (!locationId) return null;
  const background = selectBackground({
    backgrounds: gameContent.backgrounds,
    locationId,
    progress,
    previousBackgroundId,
  });
  return background?.id ?? null;
}

/**
 * Chooses a background once on load, again when the location changes, and sometimes when the
 * visitor leaves the page/screen and comes back (triggered by bumping `refreshToken`).
 */
export function useCurrentBackground(locationId: string | null, refreshToken = 0): Background | null {
  const { progress, setLastBackground } = useProgress();
  const [selection, setSelection] = useState(() => ({
    locationId,
    backgroundId: pickBackgroundId(locationId, progress, progress.lastBackgroundId),
  }));

  if (selection.locationId !== locationId) {
    setSelection({
      locationId,
      backgroundId: pickBackgroundId(locationId, progress, selection.backgroundId),
    });
  }

  const { backgroundId } = selection;
  useEffect(() => {
    if (backgroundId) setLastBackground(backgroundId);
  }, [backgroundId, setLastBackground]);

  // On returning to the page/home screen, sometimes shuffle to a different unlocked background.
  const lastRefreshRef = useRef(refreshToken);
  useEffect(() => {
    if (lastRefreshRef.current === refreshToken) return;
    lastRefreshRef.current = refreshToken;
    if (!locationId) return;
    if (Math.random() > 0.65) return;
    setSelection({
      locationId,
      backgroundId: pickBackgroundId(locationId, progress, backgroundId),
    });
    // Only the refresh signal should trigger a reroll; progress changes on every save.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshToken, locationId]);

  // A background pinned in Settings wins over the random choice, as long as it is still valid.
  const pinnedId = locationId ? progress.preferredBackgroundIds[locationId] : undefined;
  const pinned = gameContent.backgrounds.find(
    (background) =>
      background.id === pinnedId && background.locationId === locationId && isBackgroundUnlocked(background, progress),
  );
  return pinned ?? gameContent.backgrounds.find((background) => background.id === backgroundId) ?? null;
}
