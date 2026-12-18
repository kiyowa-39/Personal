import type { Card } from "../types";

/**
 * Every collectible card. The banners in banners.ts decide which cards can be drawn.
 * Add the image to public/assets/cards/ and reference it here.
 */
export const cardData: Card[] = [
  // 1 star
  { id: "card_rowlet_hoot", name: "Morning Hoot", rarity: 1, characterId: "npc_rowlet", image: "assets/cards/card_rowlet_hoot.png" },
  { id: "card_sprigatito_nap", name: "Sunbeam Nap", rarity: 1, characterId: "npc_sprigatito", image: "assets/cards/card_sprigatito_nap.png" },
  { id: "card_popplio_bubbles", name: "Bubble Trick", rarity: 1, characterId: "npc_popplio", image: "assets/cards/card_popplio_bubbles.png" },
  { id: "card_reimu_tea", name: "Tea Break", rarity: 1, characterId: "npc_reimu_hakurei", image: "assets/cards/card_reimu_tea.png" },
  // 2 stars
  { id: "card_sparkle_ribbon", name: "Ribbon Day", rarity: 2, characterId: "npc_sparkle", image: "assets/cards/card_sparkle_ribbon.png" },
  { id: "card_v1_patrol", name: "Street Patrol", rarity: 2, characterId: "npc_v1", image: "assets/cards/card_v1_patrol.png" },
  { id: "card_shy_rowlet_peek", name: "Peek-a-Hoo", rarity: 2, characterId: "npc_shy_rowlet", image: "assets/cards/card_shy_rowlet_peek.png" },
  // 3 stars
  { id: "card_blahaj_cozy", name: "Cozy Current", rarity: 3, characterId: "npc_blahaj", image: "assets/cards/card_blahaj_cozy.png" },
  { id: "card_nero_encore", name: "Emperor's Encore", rarity: 3, characterId: "npc_nero_claudius", image: "assets/cards/card_nero_encore.png" },
  { id: "card_sylveon_grace", name: "Ribbon Feelers", rarity: 3, characterId: "npc_sylveon", image: "assets/cards/card_sylveon_grace.png" },
  // 4 stars
  { id: "card_sparkle_finale", name: "Masked Finale", rarity: 4, characterId: "npc_sparkle", image: "assets/cards/card_sparkle_finale.png" },
  { id: "card_sprigatito_bloom", name: "Spring in Bloom", rarity: 4, characterId: "npc_sprigatito", image: "assets/cards/card_sprigatito_bloom.png" },
];
