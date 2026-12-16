import type { GameEvent } from "../types";

/** Banner events in the lower corner of the home screen. Only active events inside their date range are shown. */
export const eventData: GameEvent[] = [
  {
    id: "event_welcome",
    title: "Welcome to the site",
    description: "Meet the cast and find out who built this place.",
    image: "assets/events/welcome.svg",
    destination: "about",
    active: true,
  },
  {
    id: "event_gacha_banner",
    title: "Moonlight Banner",
    description: "Better odds for rare cards, for a limited time.",
    image: "assets/events/gacha.svg",
    destination: "gacha",
    active: true,
  },
  {
    id: "event_new_writeup",
    title: "New writeup released",
    description: "Read the latest challenge writeup.",
    image: "assets/events/writeup.svg",
    destination: "show",
    articleId: "intro-to-web-recon",
    active: true,
  },
];
