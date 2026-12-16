import type { ClaimCycle, GameContent, PlayerProgress, Reward } from "../../types";
import { addCrystals } from "../currency/currency";
import { unlockBackground, unlockCharacter, unlockLocation } from "../progression/unlocks";

/** "once" rewards use this fixed key; "daily" rewards use today's date, so they can be claimed again tomorrow. */
export function getCycleKey(cycle: ClaimCycle, today: string): string {
  return cycle === "daily" ? today : "once";
}

export function isRewardClaimed(
  progress: PlayerProgress,
  claimId: string,
  cycle: ClaimCycle,
  today: string,
): boolean {
  return progress.claimedRewards[claimId] === getCycleKey(cycle, today);
}

/** Hands out every part of a reward. Unlocks that already happened change nothing. */
export function applyReward(progress: PlayerProgress, reward: Reward): PlayerProgress {
  let next = progress;
  if (reward.crystals) next = addCrystals(next, reward.crystals);
  if (reward.experience && Number.isInteger(reward.experience) && reward.experience > 0) {
    next = { ...next, experience: next.experience + reward.experience };
  }
  if (reward.unlockLocationId) next = unlockLocation(next, reward.unlockLocationId);
  if (reward.unlockBackgroundId) next = unlockBackground(next, reward.unlockBackgroundId);
  if (reward.unlockCharacterId) next = unlockCharacter(next, reward.unlockCharacterId);
  return next;
}

/**
 * Pays a reward and remembers it, unless it was already claimed in the current cycle.
 * This is the only function that marks a reward as claimed.
 */
export function claimReward(
  progress: PlayerProgress,
  claimId: string,
  cycle: ClaimCycle,
  reward: Reward,
  today: string,
): PlayerProgress {
  if (isRewardClaimed(progress, claimId, cycle, today)) return progress;
  const paid = applyReward(progress, reward);
  return { ...paid, claimedRewards: { ...paid.claimedRewards, [claimId]: getCycleKey(cycle, today) } };
}

/** Short texts for the reward, such as "+40 crystals" or "Unlocks Park". */
export function describeReward(reward: Reward, content: GameContent): string[] {
  const labels: string[] = [];
  if (reward.crystals) labels.push(`+${reward.crystals} crystals`);
  if (reward.experience) labels.push(`+${reward.experience} XP`);
  const location = content.locations.find((item) => item.id === reward.unlockLocationId);
  if (location) labels.push(`Unlocks ${location.name}`);
  const background = content.backgrounds.find((item) => item.id === reward.unlockBackgroundId);
  if (background) labels.push(`Unlocks background: ${background.name}`);
  const character = content.characters.find((item) => item.id === reward.unlockCharacterId);
  if (character) labels.push(`${character.name} appears`);
  return labels;
}
