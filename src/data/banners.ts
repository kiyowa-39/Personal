import type { GachaBanner } from "../types";

/**
 * Gacha banners. Rates are percentages per rarity and must add up to 100.
 * A rarity with a rate above 0 needs at least one card of that rarity in cardIds.
 */
export const bannerData: GachaBanner[] = [
  {
    id: "banner_welcome",
    name: "Welcome Banner",
    description: "The standard collection. Masked Finale is more likely to appear.",
    image: "assets/banners/banner_welcome.svg",
    active: true,
    singlePullCost: 100,
    tenPullCost: 900,
    rates: { 1: 50, 2: 35, 3: 12, 4: 3 },
    cardIds: [
      "card_rowlet_hoot", "card_sprigatito_nap", "card_popplio_bubbles", "card_reimu_tea",
      "card_sparkle_ribbon", "card_v1_patrol", "card_shy_rowlet_peek",
      "card_blahaj_cozy", "card_nero_encore", "card_sylveon_grace",
      "card_sparkle_finale", "card_sprigatito_bloom",
    ],
    featuredCardIds: ["card_sparkle_finale"],
  },
  {
    id: "banner_moonlight",
    name: "Moonlight Banner",
    description: "A smaller pool with better odds for rare cards. Spring in Bloom is more likely to appear.",
    image: "assets/banners/banner_moonlight.svg",
    active: true,
    singlePullCost: 150,
    tenPullCost: 1350,
    rates: { 1: 40, 2: 40, 3: 15, 4: 5 },
    cardIds: [
      "card_rowlet_hoot", "card_sprigatito_nap",
      "card_sparkle_ribbon", "card_v1_patrol", "card_shy_rowlet_peek",
      "card_blahaj_cozy", "card_nero_encore",
      "card_sparkle_finale", "card_sprigatito_bloom",
    ],
    featuredCardIds: ["card_sprigatito_bloom"],
    featuredWeight: 4,
    tenPullGuaranteeRarity: 3,
  },
];
