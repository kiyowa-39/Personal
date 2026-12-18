import type { Location } from "../types";

/** The first entry that is unlocked by default is the starting location. */
export const locationData: Location[] = [
  {
    id: "scramble_crossing",
    name: "Scramble Crossing",
    description: "The bright city crossing where everyone meets.",
    unlockedByDefault: true,
    objects: [
      {
        id: "obj_crossing_billboard",
        name: "Billboard",
        position: { x: 73, y: 33 },
        size: { width: 20, height: 24 },
        dialogue: [
          "The billboard cycles through bright advertisements for places you have not visited yet.",
        ],
      },
      {
        id: "obj_crossing_crosswalk",
        name: "Crosswalk",
        position: { x: 52, y: 63 },
        size: { width: 28, height: 7 },
        hidden: true,
        dialogue: [
          "You stand in the middle of the crossing. For a second, the whole city seems to pause.",
          "You found a hidden interaction!",
        ],
      },
    ],
  },
  {
    id: "school_courtyard",
    name: "School Courtyard",
    description: "Benches, a big tree, and most of the students.",
    unlockedByDefault: true,
    objects: [
      {
        id: "obj_courtyard_bench",
        name: "Bench",
        position: { x: 90, y: 63 },
        size: { width: 12, height: 8 },
        dialogue: ["A well-worn bench. Someone left a bookmark between the slats."],
      },
      {
        id: "obj_courtyard_tree_carving",
        name: "Old tree",
        position: { x: 70, y: 45 },
        size: { width: 5, height: 12 },
        hidden: true,
        dialogue: [
          "Carved into the bark, almost faded away: \"Keep exploring.\"",
          "You found a hidden interaction!",
        ],
      },
    ],
  },
  {
    id: "school_hallway",
    name: "School Hallway",
    description: "Lockers, notice boards, and freshly waxed floors.",
    unlockedByDefault: true,
    objects: [
      {
        id: "obj_hallway_notice_board",
        name: "Notice board",
        position: { x: 12, y: 50 },
        size: { width: 9, height: 22 },
        dialogue: [
          "Club flyers, lost umbrellas, and a note: \"Writeups are in the Show menu.\"",
        ],
      },
    ],
  },
  {
    id: "classroom",
    name: "Classroom",
    description: "Empty desks after the last bell.",
    unlockedByDefault: true,
    objects: [
      {
        id: "obj_classroom_blackboard",
        name: "Blackboard",
        position: { x: 49, y: 31 },
        size: { width: 40, height: 22 },
        dialogue: ["Today's lesson is still on the board. The last line says: \"Explore everything.\""],
      },
    ],
  },
  {
    id: "street",
    name: "Street",
    description: "The road home from school.",
    unlockedByDefault: false,
    unlockHint: "Complete an exploration mission to unlock.",
  },
  {
    id: "park",
    name: "Park",
    description: "A quiet path around the pond.",
    unlockedByDefault: false,
    unlockHint: "Complete an exploration mission to unlock.",
  },
  {
    id: "cafe",
    name: "Café",
    description: "Warm lights and a corner table.",
    unlockedByDefault: false,
    unlockHint: "Discover three characters to unlock.",
  },
];
