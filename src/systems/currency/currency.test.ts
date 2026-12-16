import { describe, expect, it } from "vitest";
import { createDefaultProgress } from "../save/saveStorage";
import { addCrystals, spendCrystals } from "./currency";

const progress = { ...createDefaultProgress(), crystals: 100 };

describe("addCrystals", () => {
  it("adds a valid amount", () => {
    expect(addCrystals(progress, 50).crystals).toBe(150);
  });

  it.each([0, -5, 1.5, NaN])("ignores invalid amount %s", (amount) => {
    expect(addCrystals(progress, amount)).toBe(progress);
  });
});

describe("spendCrystals", () => {
  it("deducts when the balance is sufficient", () => {
    const result = spendCrystals(progress, 100);
    expect(result.ok && result.progress.crystals).toBe(0);
  });

  it("refuses when the balance is too low and keeps the balance", () => {
    expect(spendCrystals(progress, 101)).toEqual({ ok: false, reason: "insufficient_crystals" });
  });

  it("refuses invalid amounts", () => {
    expect(spendCrystals(progress, -1)).toEqual({ ok: false, reason: "invalid_amount" });
  });
});
