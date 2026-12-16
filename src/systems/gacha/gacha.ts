import type { Card, GachaBanner, PlayerProgress, Rarity } from "../../types";
import { spendCrystals } from "../currency/currency";
import { addDailyStat } from "../missions/dailyStats";

export const TEN_PULL_COUNT = 10;
export type PullCount = 1 | typeof TEN_PULL_COUNT;

const DEFAULT_FEATURED_WEIGHT = 3;
const DEFAULT_TEN_PULL_GUARANTEE: Rarity = 2;
/** Highest first, so the roll walks from the rarest to the most common rarity. */
export const RARITIES_HIGH_TO_LOW: Rarity[] = [4, 3, 2, 1];

/** Returns a number from 0 (inclusive) to 1 (exclusive), like Math.random. Tests pass in a fixed one. */
export type RandomSource = () => number;

export interface PullResult {
  card: Card;
  /** True if the player did not own this card before this pull. */
  isNew: boolean;
}

export type PullFailure = "invalid_pull_count" | "invalid_banner" | "insufficient_crystals";

export type PullOutcome =
  | { ok: true; progress: PlayerProgress; results: PullResult[] }
  | { ok: false; reason: PullFailure };

export const PULL_FAILURE_MESSAGES: Record<PullFailure, string> = {
  invalid_pull_count: "That pull option is not available.",
  invalid_banner: "This banner is not available right now.",
  insufficient_crystals: "Not enough crystals for this pull.",
};

export function getPullCost(banner: GachaBanner, count: PullCount): number {
  return count === 1 ? banner.singlePullCost : banner.tenPullCost;
}

function getBannerCards(banner: GachaBanner, cardsById: Map<string, Card>): Card[] {
  return banner.cardIds.flatMap((id) => cardsById.get(id) ?? []);
}

/** The rates shown to the player: only rarities that can actually be drawn from this banner. */
export function getDisplayedRates(
  banner: GachaBanner,
  cardsById: Map<string, Card>,
): { rarity: Rarity; percent: number }[] {
  const cards = getBannerCards(banner, cardsById);
  return RARITIES_HIGH_TO_LOW.filter(
    (rarity) => banner.rates[rarity] > 0 && cards.some((card) => card.rarity === rarity),
  ).map((rarity) => ({ rarity, percent: banner.rates[rarity] }));
}

/** Picks an index from weights: a roll between 0 and the total decides which slice it lands in. */
function pickWeightedIndex(weights: number[], random: RandomSource): number {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let roll = random() * total;
  for (let index = 0; index < weights.length; index++) {
    roll -= weights[index];
    if (roll < 0) return index;
  }
  return weights.length - 1; // Only reached through floating point rounding.
}

/** Draws one card: first the rarity by the banner's rates, then a card of that rarity (featured ones weigh more). */
function drawCard(banner: GachaBanner, cards: Card[], random: RandomSource, minimumRarity: Rarity): Card {
  const featuredWeight = banner.featuredWeight ?? DEFAULT_FEATURED_WEIGHT;
  const featuredIds = new Set(banner.featuredCardIds ?? []);

  const drawableRarities = RARITIES_HIGH_TO_LOW.filter(
    (rarity) => banner.rates[rarity] > 0 && cards.some((card) => card.rarity === rarity),
  );
  // If the banner has nothing at or above the minimum rarity, the minimum is ignored instead of failing.
  const allowedRarities = drawableRarities.filter((rarity) => rarity >= minimumRarity);
  const rarityChoices = allowedRarities.length > 0 ? allowedRarities : drawableRarities;

  const rarity = rarityChoices[pickWeightedIndex(rarityChoices.map((choice) => banner.rates[choice]), random)];
  const candidates = cards.filter((card) => card.rarity === rarity);
  return candidates[
    pickWeightedIndex(
      candidates.map((card) => (featuredIds.has(card.id) ? featuredWeight : 1)),
      random,
    )
  ];
}

/** Rolls the cards for a pull without touching any progress. A ten-pull guarantees its last card. */
export function drawCards(
  banner: GachaBanner,
  cardsById: Map<string, Card>,
  count: PullCount,
  random: RandomSource,
): Card[] {
  const cards = getBannerCards(banner, cardsById);
  if (cards.length === 0) return [];

  const drawn: Card[] = [];
  for (let index = 0; index < count; index++) {
    drawn.push(drawCard(banner, cards, random, 1));
  }
  if (count === TEN_PULL_COUNT) {
    const guaranteedRarity = banner.tenPullGuaranteeRarity ?? DEFAULT_TEN_PULL_GUARANTEE;
    if (!drawn.some((card) => card.rarity >= guaranteedRarity)) {
      drawn[drawn.length - 1] = drawCard(banner, cards, random, guaranteedRarity);
    }
  }
  return drawn;
}

/**
 * Charges the crystals and adds the cards to the collection in one step.
 * If the balance is too low nothing changes, so a failed pull never costs anything.
 */
export function applyPull(
  progress: PlayerProgress,
  cost: number,
  drawnCards: Card[],
  today: string,
): PullOutcome {
  if (drawnCards.length === 0) return { ok: false, reason: "invalid_banner" };
  const payment = spendCrystals(progress, cost);
  if (!payment.ok) {
    return { ok: false, reason: payment.reason === "invalid_amount" ? "invalid_banner" : "insufficient_crystals" };
  }

  const collection = { ...payment.progress.cardCollection };
  const results: PullResult[] = drawnCards.map((card) => {
    const isNew = (collection[card.id] ?? 0) === 0;
    collection[card.id] = (collection[card.id] ?? 0) + 1;
    return { card, isNew };
  });

  const updated: PlayerProgress = {
    ...payment.progress,
    cardCollection: collection,
    totalPulls: payment.progress.totalPulls + drawnCards.length,
  };
  return { ok: true, progress: addDailyStat(updated, "pulls", drawnCards.length, today), results };
}

/** Rolls and applies a pull. The app calls the two steps separately (see ProgressContext); this keeps tests short. */
export function pullGacha(
  progress: PlayerProgress,
  banner: GachaBanner,
  cardsById: Map<string, Card>,
  count: PullCount,
  random: RandomSource,
  today: string,
): PullOutcome {
  if (count !== 1 && count !== TEN_PULL_COUNT) return { ok: false, reason: "invalid_pull_count" };
  // Check the balance first so a poor player does not get a roll at all.
  if (progress.crystals < getPullCost(banner, count)) return { ok: false, reason: "insufficient_crystals" };
  return applyPull(progress, getPullCost(banner, count), drawCards(banner, cardsById, count, random), today);
}
