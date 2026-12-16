import type { GachaBanner } from "../types";

/**
 * Gacha banners. Rates are percentages per rarity and must add up to 100.
 * A rarity with a rate above 0 needs at least one card of that rarity in cardIds.
 * Sample content.
 */
export const bannerData: GachaBanner[] = [
  {
    id: "banner_welcome",
    name: "Welcome Banner",
    description: "The standard collection. Sunset Promise is more likely to appear.",
    image: "assets/banners/banner_welcome.svg",
    active: true,
    singlePullCost: 100,
    tenPullCost: 900,
    rates: { 1: 50, 2: 35, 3: 12, 4: 3 },
    cardIds: [
      "card_mika_greeting", "card_rin_corner", "card_hana_patrol", "card_kei_break",
      "card_sora_walk", "card_mika_afterschool", "card_kei_notes",
      "card_rin_tree", "card_hana_duty", "card_yuu_smile",
      "card_mika_sunset", "card_sora_moon",
    ],
    featuredCardIds: ["card_mika_sunset"],
  },
  {
    id: "banner_moonlight",
    name: "Moonlight Banner",
    description: "A smaller pool with better odds for rare cards. Moonlit Whisper is more likely to appear.",
    image: "assets/banners/banner_moonlight.svg",
    active: true,
    singlePullCost: 150,
    tenPullCost: 1350,
    rates: { 1: 40, 2: 40, 3: 15, 4: 5 },
    cardIds: [
      "card_rin_corner", "card_kei_break",
      "card_sora_walk", "card_kei_notes",
      "card_rin_tree", "card_yuu_smile",
      "card_sora_moon", "card_mika_sunset",
    ],
    featuredCardIds: ["card_sora_moon"],
    featuredWeight: 4,
    tenPullGuaranteeRarity: 3,
  },
];
