import { useEffect, useState } from "react";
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
 * Chooses a background once on load and again only when the location changes.
 * The choice is stored in state, so ordinary re-renders never pick a new one.
 */
export function useCurrentBackground(locationId: string | null): Background | null {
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

  // A background pinned in Settings wins over the random choice, as long as it is still valid.
  const pinnedId = locationId ? progress.preferredBackgroundIds[locationId] : undefined;
  const pinned = gameContent.backgrounds.find(
    (background) =>
      background.id === pinnedId && background.locationId === locationId && isBackgroundUnlocked(background, progress),
  );
  return pinned ?? gameContent.backgrounds.find((background) => background.id === backgroundId) ?? null;
}
