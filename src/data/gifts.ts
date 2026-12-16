import type { Gift } from "../types";

/** Rewards that are claimed on the Gifts screen. "daily" gifts come back every local day. Sample content. */
export const giftData: Gift[] = [
  {
    id: "gift_welcome",
    title: "Welcome gift",
    description: "A thank-you for visiting.",
    cycle: "once",
    reward: { crystals: 200 },
  },
  {
    id: "gift_daily",
    title: "Daily gift",
    description: "Come back every day for more crystals.",
    cycle: "daily",
    reward: { crystals: 100, experience: 5 },
  },
];
