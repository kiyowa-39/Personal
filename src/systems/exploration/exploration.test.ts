import { describe, expect, it } from "vitest";
import { createDefaultProgress } from "../save/saveStorage";
import { OBJECT_DISCOVERY_CRYSTAL_REWARD, discoverObject, visitLocation } from "./exploration";

const progress = createDefaultProgress();

describe("visitLocation", () => {
  it("records a visit once", () => {
    const visited = visitLocation(progress, "park");
    expect(visited.visitedLocationIds).toEqual(["park"]);
    expect(visitLocation(visited, "park")).toBe(visited);
  });
});

describe("discoverObject", () => {
  it("pays the reward only the first time", () => {
    const first = discoverObject(progress, "board");
    expect(first.crystals).toBe(progress.crystals + OBJECT_DISCOVERY_CRYSTAL_REWARD);
    expect(discoverObject(first, "board")).toBe(first);
  });
});
