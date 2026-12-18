import type { Mission } from "../types";

/**
 * Every mission is defined here; progress is tracked automatically from the player's save.
 * "daily" missions reset each local day, every other category can be claimed once.
 * Sample content: replace with your own missions.
 */
export const missionData: Mission[] = [
  // ---- daily ----
  {
    id: "daily_talk",
    title: "Say hello",
    description: "Talk to characters or inspect objects 3 times today.",
    category: "daily",
    requirement: { type: "metric", metric: "dailyConversations", target: 3 },
    reward: { crystals: 30, experience: 10 },
  },
  {
    id: "daily_active",
    title: "Take a stroll",
    description: "Spend 3 minutes actively exploring today.",
    category: "daily",
    requirement: { type: "metric", metric: "dailyActiveSeconds", target: 180 },
    reward: { crystals: 40, experience: 10 },
  },
  {
    id: "daily_pull",
    title: "Try your luck",
    description: "Make a gacha pull today.",
    category: "daily",
    requirement: { type: "metric", metric: "dailyPulls", target: 1 },
    reward: { crystals: 20 },
  },

  // ---- exploration ----
  {
    id: "explore_about",
    title: "Meet the author",
    description: "Visit the About Me page.",
    category: "exploration",
    requirement: { type: "visitScreen", screen: "about" },
    reward: { crystals: 30, experience: 20 },
  },
  {
    id: "explore_three_locations",
    title: "Getting around",
    description: "Visit 3 different locations.",
    category: "exploration",
    requirement: { type: "metric", metric: "locationsVisited", target: 3 },
    reward: { crystals: 50, unlockLocationId: "street" },
  },
  {
    id: "explore_hidden",
    title: "Look closer",
    description: "Discover a hidden interaction.",
    category: "exploration",
    requirement: { type: "metric", metric: "hiddenObjectsDiscovered", target: 1 },
    reward: { crystals: 60, unlockLocationId: "park" },
  },
  {
    id: "explore_all_objects",
    title: "Curious hands",
    description: "Find every interaction in every location.",
    category: "exploration",
    requirement: { type: "metric", metric: "objectsDiscovered", target: "all" },
    reward: { crystals: 100, unlockCharacterId: "npc_shy_rowlet" },
  },
  {
    id: "explore_every_location",
    title: "World tour",
    description: "Visit every location.",
    category: "exploration",
    requirement: { type: "metric", metric: "locationsVisited", target: "all" },
    reward: { crystals: 150, experience: 50, unlockBackgroundId: "school_courtyard_sunset" },
  },

  // ---- reading ----
  {
    id: "read_first_writeup",
    title: "First writeup",
    description: "Read a writeup to the end.",
    category: "reading",
    requirement: { type: "metric", metric: "articlesRead", target: 1, articleCategory: "writeup" },
    reward: { crystals: 50, experience: 20 },
  },
  {
    id: "read_blog",
    title: "Dear diary",
    description: "Read a blog entry to the end.",
    category: "reading",
    requirement: { type: "metric", metric: "articlesRead", target: 1, articleCategory: "blog" },
    reward: { crystals: 40, experience: 10 },
  },
  {
    id: "read_everything",
    title: "Bookworm",
    description: "Read every article.",
    category: "reading",
    requirement: { type: "metric", metric: "articlesRead", target: "all" },
    reward: { crystals: 120, experience: 40 },
  },

  // ---- character discovery ----
  {
    id: "character_three",
    title: "New friends",
    description: "Discover 3 characters.",
    category: "character",
    requirement: { type: "metric", metric: "charactersDiscovered", target: 3 },
    reward: { crystals: 50, unlockLocationId: "cafe" },
  },
  {
    id: "character_all",
    title: "Gotta meet them all",
    description: "Discover every character.",
    category: "character",
    requirement: { type: "metric", metric: "charactersDiscovered", target: "all" },
    reward: { crystals: 200, experience: 60 },
  },

  // ---- special events ----
  {
    id: "special_first_pull",
    title: "Welcome event: first pull",
    description: "Make your first gacha pull.",
    category: "special",
    requirement: { type: "metric", metric: "totalPulls", target: 1 },
    reward: { crystals: 100 },
  },
  {
    id: "special_collect_five",
    title: "Welcome event: collector",
    description: "Collect 5 different cards.",
    category: "special",
    requirement: { type: "metric", metric: "cardsCollected", target: 5 },
    reward: { crystals: 150, experience: 30 },
  },
];
