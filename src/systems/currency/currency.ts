import type { PlayerProgress } from "../../types";

export type SpendResult =
  | { ok: true; progress: PlayerProgress }
  | { ok: false; reason: "invalid_amount" | "insufficient_crystals" };

function isValidAmount(amount: number): boolean {
  return Number.isInteger(amount) && amount > 0;
}

/** Invalid amounts (zero, negative, fractional, NaN) leave the balance unchanged. */
export function addCrystals(progress: PlayerProgress, amount: number): PlayerProgress {
  if (!isValidAmount(amount)) return progress;
  return { ...progress, crystals: progress.crystals + amount };
}

export function spendCrystals(progress: PlayerProgress, amount: number): SpendResult {
  if (!isValidAmount(amount)) return { ok: false, reason: "invalid_amount" };
  if (progress.crystals < amount) return { ok: false, reason: "insufficient_crystals" };
  return { ok: true, progress: { ...progress, crystals: progress.crystals - amount } };
}
