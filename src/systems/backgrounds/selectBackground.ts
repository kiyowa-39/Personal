import type { Background, PlayerProgress } from "../../types";

export function isBackgroundUnlocked(background: Background, progress: PlayerProgress): boolean {
  return background.unlockedByDefault || progress.unlockedBackgroundIds.includes(background.id);
}

interface SelectBackgroundOptions {
  backgrounds: Background[];
  locationId: string;
  progress: PlayerProgress;
  /** Background shown last. It is skipped when another one is available. */
  previousBackgroundId?: string | null;
  /** Injectable for tests. Must return a number in [0, 1). */
  random?: () => number;
}

/** Picks a random unlocked background for the location, avoiding an immediate repeat. */
export function selectBackground({
  backgrounds,
  locationId,
  progress,
  previousBackgroundId = null,
  random = Math.random,
}: SelectBackgroundOptions): Background | null {
  const candidates = backgrounds.filter(
    (background) =>
      background.locationId === locationId && isBackgroundUnlocked(background, progress),
  );
  if (candidates.length === 0) return null;

  const differentCandidates = candidates.filter(
    (background) => background.id !== previousBackgroundId,
  );
  const pool = differentCandidates.length > 0 ? differentCandidates : candidates;
  return pool[Math.floor(random() * pool.length)];
}
