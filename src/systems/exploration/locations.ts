import type { Location, PlayerProgress } from "../../types";

export function isLocationUnlocked(location: Location, progress: PlayerProgress): boolean {
  return location.unlockedByDefault || progress.unlockedLocationIds.includes(location.id);
}

/**
 * Returns the location the player is in. If the saved location is missing or locked
 * (for example after content changed), the first unlocked location is used instead.
 */
export function resolveCurrentLocation(
  locations: Location[],
  progress: PlayerProgress,
): Location | null {
  const savedLocation = locations.find((location) => location.id === progress.currentLocationId);
  if (savedLocation && isLocationUnlocked(savedLocation, progress)) return savedLocation;
  return locations.find((location) => isLocationUnlocked(location, progress)) ?? null;
}
