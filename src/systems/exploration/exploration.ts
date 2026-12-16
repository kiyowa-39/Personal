import type { PlayerProgress } from "../../types";
import { addCrystals } from "../currency/currency";

export const OBJECT_DISCOVERY_CRYSTAL_REWARD = 20;

/** Records that a location was visited. Safe to call repeatedly. */
export function visitLocation(progress: PlayerProgress, locationId: string): PlayerProgress {
  if (progress.visitedLocationIds.includes(locationId)) return progress;
  return { ...progress, visitedLocationIds: [...progress.visitedLocationIds, locationId] };
}

/** First click on an object records it and pays a one-time reward. */
export function discoverObject(progress: PlayerProgress, objectId: string): PlayerProgress {
  if (progress.discoveredObjectIds.includes(objectId)) return progress;
  const withDiscovery = { ...progress, discoveredObjectIds: [...progress.discoveredObjectIds, objectId] };
  return addCrystals(withDiscovery, OBJECT_DISCOVERY_CRYSTAL_REWARD);
}
