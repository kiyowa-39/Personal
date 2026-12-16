import type { Background } from "../types";

/**
 * Every background image is registered here. To add one, put the image in
 * public/assets/backgrounds/ and add an entry that points at it.
 */
export const backgroundData: Background[] = [
  {
    id: "school_courtyard_day",
    name: "Courtyard (Day)",
    image: "assets/backgrounds/school_courtyard_day.svg",
    locationId: "school_courtyard",
    unlockedByDefault: true,
  },
  {
    id: "school_courtyard_sunset",
    name: "Courtyard (Sunset)",
    image: "assets/backgrounds/school_courtyard_sunset.svg",
    locationId: "school_courtyard",
    unlockedByDefault: false,
    npcIds: ["npc_mika", "npc_rin"],
  },
  {
    id: "school_hallway",
    name: "Hallway",
    image: "assets/backgrounds/school_hallway.svg",
    locationId: "school_hallway",
    unlockedByDefault: true,
  },
  {
    id: "classroom",
    name: "Classroom",
    image: "assets/backgrounds/classroom.svg",
    locationId: "classroom",
    unlockedByDefault: true,
  },
  {
    id: "street",
    name: "Street",
    image: "assets/backgrounds/street.svg",
    locationId: "street",
    unlockedByDefault: true,
  },
  {
    id: "park",
    name: "Park",
    image: "assets/backgrounds/park.svg",
    locationId: "park",
    unlockedByDefault: true,
  },
  {
    id: "cafe",
    name: "Café",
    image: "assets/backgrounds/cafe.svg",
    locationId: "cafe",
    unlockedByDefault: true,
  },
];
