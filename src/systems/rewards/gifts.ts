import type { Gift, PlayerProgress } from "../../types";
import { claimReward, isRewardClaimed } from "./rewards";

export const giftClaimId = (gift: Gift) => `gift:${gift.id}`;

export function isGiftClaimed(gift: Gift, progress: PlayerProgress, today: string): boolean {
  return isRewardClaimed(progress, giftClaimId(gift), gift.cycle, today);
}

export function claimGift(progress: PlayerProgress, gift: Gift, today: string): PlayerProgress {
  return claimReward(progress, giftClaimId(gift), gift.cycle, gift.reward, today);
}

export function countClaimableGifts(gifts: Gift[], progress: PlayerProgress, today: string): number {
  return gifts.filter((gift) => !isGiftClaimed(gift, progress, today)).length;
}
