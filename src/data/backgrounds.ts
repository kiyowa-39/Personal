import type { Background } from "../types";

/**
 * Every background image is registered here. To add one, put the image in
 * public/assets/backgrounds/ and add an entry that points at it.
 * Backgrounds of the current location are picked at random, avoiding an immediate repeat.
 * Image sources: Project SEKAI Wiki (sekaipedia.org) dialogue/area background galleries.
 */
export const backgroundData: Background[] = [
  // ---- Scramble Crossing ----
  {
    id: "scramble_crossing_day",
    name: "Scramble Crossing",
    image: "assets/backgrounds/scramble_crossing_day.webp",
    locationId: "scramble_crossing",
    unlockedByDefault: true,
  },
  {
    id: "scramble_crossing_evening",
    name: "Scramble Crossing (Evening)",
    image: "assets/backgrounds/scramble_crossing_evening.webp",
    locationId: "scramble_crossing",
    unlockedByDefault: true,
  },
  {
    id: "scramble_crossing_night",
    name: "Scramble Crossing (Night)",
    image: "assets/backgrounds/scramble_crossing_night.webp",
    locationId: "scramble_crossing",
    unlockedByDefault: true,
  },
  // ---- School Courtyard ----
  {
    id: "school_courtyard_day",
    name: "Courtyard (Day)",
    image: "assets/backgrounds/school_courtyard_day.webp",
    locationId: "school_courtyard",
    unlockedByDefault: true,
  },
  {
    id: "school_courtyard_evening",
    name: "Courtyard (Sunset)",
    image: "assets/backgrounds/school_courtyard_evening.webp",
    locationId: "school_courtyard",
    unlockedByDefault: true,
  },
  {
    id: "school_courtyard_sunset",
    name: "Courtyard (Festival)",
    image: "assets/backgrounds/school_courtyard_sunset.webp",
    locationId: "school_courtyard",
    unlockedByDefault: false,
  },
  // ---- School Hallway ----
  {
    id: "school_hallway",
    name: "Hallway",
    image: "assets/backgrounds/school_hallway.webp",
    locationId: "school_hallway",
    unlockedByDefault: true,
  },
  {
    id: "school_hallway_evening",
    name: "Hallway (Evening)",
    image: "assets/backgrounds/school_hallway_evening.webp",
    locationId: "school_hallway",
    unlockedByDefault: true,
  },
  // ---- Classroom ----
  {
    id: "classroom",
    name: "Classroom",
    image: "assets/backgrounds/classroom.webp",
    locationId: "classroom",
    unlockedByDefault: true,
  },
  {
    id: "classroom_evening",
    name: "Classroom (Evening)",
    image: "assets/backgrounds/classroom_evening.webp",
    locationId: "classroom",
    unlockedByDefault: true,
  },
  // ---- Street ----
  {
    id: "street",
    name: "Street",
    image: "assets/backgrounds/street.webp",
    locationId: "street",
    unlockedByDefault: true,
  },
  {
    id: "street_evening",
    name: "Street (Evening)",
    image: "assets/backgrounds/street_evening.webp",
    locationId: "street",
    unlockedByDefault: true,
  },
  {
    id: "street_main_day",
    name: "Main Street",
    image: "assets/backgrounds/street_main_day.webp",
    locationId: "street",
    unlockedByDefault: true,
  },
  // ---- Park ----
  {
    id: "park",
    name: "Park",
    image: "assets/backgrounds/park.webp",
    locationId: "park",
    unlockedByDefault: true,
  },
  {
    id: "park_evening",
    name: "Park (Evening)",
    image: "assets/backgrounds/park_evening.webp",
    locationId: "park",
    unlockedByDefault: true,
  },
  {
    id: "park_cherry",
    name: "Park (Cherry Blossoms)",
    image: "assets/backgrounds/park_cherry.webp",
    locationId: "park",
    unlockedByDefault: true,
  },
  // ---- Café ----
  {
    id: "cafe",
    name: "Café",
    image: "assets/backgrounds/cafe.webp",
    locationId: "cafe",
    unlockedByDefault: true,
  },
  {
    id: "cafe_evening",
    name: "Café (Evening)",
    image: "assets/backgrounds/cafe_evening.webp",
    locationId: "cafe",
    unlockedByDefault: true,
  },
  {
    id: "cafe_live_house",
    name: "Live House",
    image: "assets/backgrounds/cafe_live_house.webp",
    locationId: "cafe",
    unlockedByDefault: true,
  },
];
