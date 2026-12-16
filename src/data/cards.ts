import type { Card } from "../types";

/**
 * Every collectible card. The banners in banners.ts decide which cards can be drawn.
 * Add the image to public/assets/cards/ and reference it here. Sample content.
 */
export const cardData: Card[] = [
  // 1 star
  { id: "card_mika_greeting", name: "Morning Greeting", rarity: 1, characterId: "npc_mika", image: "assets/cards/card_mika_greeting.svg" },
  { id: "card_rin_corner", name: "Quiet Corner", rarity: 1, characterId: "npc_rin", image: "assets/cards/card_rin_corner.svg" },
  { id: "card_hana_patrol", name: "Hallway Patrol", rarity: 1, characterId: "npc_hana", image: "assets/cards/card_hana_patrol.svg" },
  { id: "card_kei_break", name: "Study Break", rarity: 1, characterId: "npc_kei", image: "assets/cards/card_kei_break.svg" },
  // 2 stars
  { id: "card_sora_walk", name: "Courtyard Walk", rarity: 2, characterId: "npc_sora", image: "assets/cards/card_sora_walk.svg" },
  { id: "card_mika_afterschool", name: "After School", rarity: 2, characterId: "npc_mika", image: "assets/cards/card_mika_afterschool.svg" },
  { id: "card_kei_notes", name: "Notebook Notes", rarity: 2, characterId: "npc_kei", image: "assets/cards/card_kei_notes.svg" },
  // 3 stars
  { id: "card_rin_tree", name: "Under the Tree", rarity: 3, characterId: "npc_rin", image: "assets/cards/card_rin_tree.svg" },
  { id: "card_hana_duty", name: "Cleaning Duty Hero", rarity: 3, characterId: "npc_hana", image: "assets/cards/card_hana_duty.svg" },
  { id: "card_yuu_smile", name: "Shy Smile", rarity: 3, characterId: "npc_yuu", image: "assets/cards/card_yuu_smile.svg" },
  // 4 stars
  { id: "card_mika_sunset", name: "Sunset Promise", rarity: 4, characterId: "npc_mika", image: "assets/cards/card_mika_sunset.svg" },
  { id: "card_sora_moon", name: "Moonlit Whisper", rarity: 4, characterId: "npc_sora", image: "assets/cards/card_sora_moon.svg" },
];
