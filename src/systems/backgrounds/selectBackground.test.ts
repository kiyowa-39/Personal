import { describe, expect, it } from "vitest";
import type { Background } from "../../types";
import { createDefaultProgress } from "../save/saveStorage";
import { selectBackground } from "./selectBackground";

function makeBackground(id: string, overrides: Partial<Background> = {}): Background {
  return { id, name: id, image: `${id}.svg`, locationId: "loc", unlockedByDefault: true, ...overrides };
}

const progress = createDefaultProgress();

describe("selectBackground", () => {
  it("returns null when the location has no available background", () => {
    const result = selectBackground({
      backgrounds: [makeBackground("a", { unlockedByDefault: false })],
      locationId: "loc",
      progress,
    });
    expect(result).toBeNull();
  });

  it("ignores backgrounds from other locations", () => {
    const result = selectBackground({
      backgrounds: [makeBackground("a", { locationId: "other" })],
      locationId: "loc",
      progress,
    });
    expect(result).toBeNull();
  });

  it("does not repeat the previous background when another exists", () => {
    const backgrounds = [makeBackground("a"), makeBackground("b")];
    for (const randomValue of [0, 0.5, 0.99]) {
      const result = selectBackground({
        backgrounds,
        locationId: "loc",
        progress,
        previousBackgroundId: "a",
        random: () => randomValue,
      });
      expect(result?.id).toBe("b");
    }
  });

  it("repeats the previous background if it is the only option", () => {
    const result = selectBackground({
      backgrounds: [makeBackground("a")],
      locationId: "loc",
      progress,
      previousBackgroundId: "a",
    });
    expect(result?.id).toBe("a");
  });

  it("includes backgrounds unlocked in the save", () => {
    const result = selectBackground({
      backgrounds: [makeBackground("secret", { unlockedByDefault: false })],
      locationId: "loc",
      progress: { ...progress, unlockedBackgroundIds: ["secret"] },
    });
    expect(result?.id).toBe("secret");
  });
});
