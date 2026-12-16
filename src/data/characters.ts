import type { Character } from "../types";

/**
 * Every NPC and archive profile lives here. The home screen renders whatever is listed,
 * so adding an entry is all that is needed to place a new NPC.
 * Sample content: replace with your own characters.
 */
export const characterData: Character[] = [
  {
    id: "npc_mika",
    name: "Mika",
    sprite: "assets/characters/mika.svg",
    location: "school_courtyard",
    position: { x: 33, y: 83, scale: 1 },
    dialogue: [
      "Hi! Welcome to the courtyard.",
      "This site is a little world. Tap people, explore places, and see what you find.",
      "You can read my owner's writeups from the Show menu.",
    ],
    description: "A cheerful guide who greets every visitor.",
    personality: "Energetic and curious.",
    initiallyVisible: true,
    afterDialogue: "show",
  },
  {
    id: "npc_rin",
    name: "Rin",
    sprite: "assets/characters/rin.svg",
    location: "school_courtyard",
    position: { x: 44.5, y: 81, scale: 1.05 },
    dialogue: [
      "...Oh. You noticed me.",
      "I like it here. It is quiet under the tree.",
    ],
    description: "A quiet student who prefers the shade.",
    personality: "Reserved, observant.",
    initiallyVisible: true,
  },
  {
    id: "npc_sora",
    name: "Sora",
    sprite: "assets/characters/sora.svg",
    location: "school_courtyard",
    position: { x: 56, y: 83, scale: 1.1 },
    dialogue: [
      "Have you seen the other places?",
      "The globe button at the top left lets you travel around.",
    ],
    description: "A calm upperclassman who knows every corner of the school.",
    personality: "Calm and dependable.",
    initiallyVisible: true,
    afterDialogue: "locations",
  },
  {
    id: "npc_hana",
    name: "Hana",
    sprite: "assets/characters/hana.svg",
    location: "school_hallway",
    position: { x: 62, y: 83, scale: 1.1 },
    dialogue: [
      "Careful, the floor was just waxed!",
      "I am on cleaning duty, so I see everyone who passes through.",
    ],
    description: "Hallway monitor with a very loud voice.",
    personality: "Bossy but kind.",
    initiallyVisible: true,
  },
  {
    id: "npc_kei",
    name: "Kei",
    sprite: "assets/characters/kei.svg",
    location: "classroom",
    position: { x: 30, y: 83, scale: 1.1 },
    dialogue: [
      "Class is over, but I am still finishing my notes.",
      "Writing things down helps me remember them.",
    ],
    description: "A note taker who documents everything.",
    personality: "Diligent and a little sleepy.",
    initiallyVisible: true,
  },
  {
    id: "npc_yuu",
    name: "Yuu",
    sprite: "assets/characters/yuu.svg",
    location: "school_courtyard",
    position: { x: 80, y: 83, scale: 1 },
    dialogue: ["You found me! Not many people look over here."],
    description: "A hidden character that appears after being unlocked.",
    personality: "Shy but playful.",
    initiallyVisible: false,
  },
];
