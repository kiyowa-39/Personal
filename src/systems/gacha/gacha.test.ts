import { describe, expect, it } from "vitest";
import { SAMPLE_CARDS, makeBanner, makeCardMap, makeProgress, seededRandom, sequenceRandom } from "../testHelpers";
import { applyPull, drawCards, getDisplayedRates, getPullCost, pullGacha } from "./gacha";

const cardsById = makeCardMap(SAMPLE_CARDS);
const TODAY = "2026-12-16";

describe("drawCards", () => {
  it("picks the rarity from the banner rates", () => {
    const banner = makeBanner(); // 50 / 30 / 15 / 5, listed from 4 stars down
    // Rolls are made in order from 4 stars down: 0-5 is 4 stars, 5-20 is 3 stars, 20-50 is 2 stars, 50-100 is 1 star.
    expect(drawCards(banner, cardsById, 1, sequenceRandom([0.04, 0]))[0].rarity).toBe(4);
    expect(drawCards(banner, cardsById, 1, sequenceRandom([0.1, 0]))[0].rarity).toBe(3);
    expect(drawCards(banner, cardsById, 1, sequenceRandom([0.3, 0]))[0].rarity).toBe(2);
    expect(drawCards(banner, cardsById, 1, sequenceRandom([0.9, 0]))[0].rarity).toBe(1);
  });

  it("matches the published rates over many pulls", () => {
    const banner = makeBanner();
    const random = seededRandom(1234);
    const total = 40_000;
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
    for (let index = 0; index < total; index++) {
      counts[drawCards(banner, cardsById, 1, random)[0].rarity] += 1;
    }
    // Each rate must be within half a percentage point of the published value.
    expect(Math.abs(counts[4] / total - 0.05)).toBeLessThan(0.005);
    expect(Math.abs(counts[3] / total - 0.15)).toBeLessThan(0.005);
    expect(Math.abs(counts[2] / total - 0.3)).toBeLessThan(0.005);
    expect(Math.abs(counts[1] / total - 0.5)).toBeLessThan(0.005);
  });

  it("draws featured cards more often than other cards of the same rarity", () => {
    const banner = makeBanner({ featuredCardIds: ["c1a"], featuredWeight: 3 });
    const random = seededRandom(99);
    let featuredCount = 0;
    let otherCount = 0;
    for (let index = 0; index < 20_000; index++) {
      const [card] = drawCards(banner, cardsById, 1, random);
      if (card.id === "c1a") featuredCount += 1;
      if (card.id === "c1b") otherCount += 1;
    }
    expect(featuredCount / otherCount).toBeGreaterThan(2.5);
    expect(featuredCount / otherCount).toBeLessThan(3.5);
  });

  it("only draws cards from the banner pool", () => {
    const banner = makeBanner({ rates: { 1: 100, 2: 0, 3: 0, 4: 0 }, cardIds: ["c1a"] });
    const drawn = drawCards(banner, cardsById, 10, seededRandom(5));
    expect(drawn.every((card) => card.id === "c1a")).toBe(true);
  });

  it("returns nothing for a banner without usable cards", () => {
    expect(drawCards(makeBanner({ cardIds: ["missing"] }), cardsById, 1, Math.random)).toEqual([]);
  });

  it("guarantees a 2-star or better card in a ten-pull that only rolled 1-stars", () => {
    const banner = makeBanner();
    // Every roll is 0.9 (a 1-star) except the guaranteed redraw, which still lands in the allowed range.
    const drawn = drawCards(banner, cardsById, 10, () => 0.9);
    expect(drawn).toHaveLength(10);
    expect(drawn.slice(0, 9).every((card) => card.rarity === 1)).toBe(true);
    expect(drawn[9].rarity).toBeGreaterThanOrEqual(2);
  });

  it("uses the banner's own guarantee rarity", () => {
    const banner = makeBanner({ tenPullGuaranteeRarity: 3 });
    const drawn = drawCards(banner, cardsById, 10, () => 0.9);
    expect(drawn[9].rarity).toBeGreaterThanOrEqual(3);
  });

  it("does not change a ten-pull that already has a good card", () => {
    const banner = makeBanner();
    const rolls = [0.9, 0, 0.9, 0, 0.9, 0, 0.9, 0, 0.9, 0, 0.9, 0, 0.9, 0, 0.9, 0, 0.3, 0, 0.9, 0];
    const drawn = drawCards(banner, cardsById, 10, sequenceRandom(rolls));
    expect(drawn[8].rarity).toBe(2);
    expect(drawn[9].rarity).toBe(1);
  });

  it("ignores the guarantee when the banner has no card that rare", () => {
    const banner = makeBanner({ rates: { 1: 100, 2: 0, 3: 0, 4: 0 }, cardIds: ["c1a"] });
    expect(drawCards(banner, cardsById, 10, () => 0.5)).toHaveLength(10);
  });
});

describe("getDisplayedRates", () => {
  it("lists only rarities that can be drawn", () => {
    const banner = makeBanner({ rates: { 1: 70, 2: 30, 3: 0, 4: 0 } });
    expect(getDisplayedRates(banner, cardsById)).toEqual([
      { rarity: 2, percent: 30 },
      { rarity: 1, percent: 70 },
    ]);
  });
});

describe("applyPull", () => {
  it("charges the crystals and adds the cards to the collection", () => {
    const progress = makeProgress({ crystals: 500 });
    const outcome = applyPull(progress, 100, [SAMPLE_CARDS[0], SAMPLE_CARDS[4]], TODAY);
    if (!outcome.ok) throw new Error("expected success");
    expect(outcome.progress.crystals).toBe(400);
    expect(outcome.progress.cardCollection).toEqual({ c1a: 1, c4: 1 });
    expect(outcome.progress.totalPulls).toBe(2);
    expect(outcome.progress.daily.pulls).toBe(2);
  });

  it("marks only the first copy as new, also inside a single pull", () => {
    const progress = makeProgress({ crystals: 500, cardCollection: { c2: 1 } });
    const outcome = applyPull(progress, 100, [SAMPLE_CARDS[2], SAMPLE_CARDS[0], SAMPLE_CARDS[0]], TODAY);
    if (!outcome.ok) throw new Error("expected success");
    expect(outcome.results.map((result) => result.isNew)).toEqual([false, true, false]);
    expect(outcome.progress.cardCollection).toEqual({ c2: 2, c1a: 2 });
  });

  it("fails without changing anything when the balance is too low", () => {
    const progress = makeProgress({ crystals: 99 });
    expect(applyPull(progress, 100, [SAMPLE_CARDS[0]], TODAY)).toEqual({ ok: false, reason: "insufficient_crystals" });
  });

  it("allows spending the exact balance", () => {
    const outcome = applyPull(makeProgress({ crystals: 100 }), 100, [SAMPLE_CARDS[0]], TODAY);
    expect(outcome.ok && outcome.progress.crystals).toBe(0);
  });

  it("rejects an empty draw and invalid costs", () => {
    expect(applyPull(makeProgress(), 100, [], TODAY)).toEqual({ ok: false, reason: "invalid_banner" });
    expect(applyPull(makeProgress(), 0, [SAMPLE_CARDS[0]], TODAY)).toEqual({ ok: false, reason: "invalid_banner" });
    expect(applyPull(makeProgress(), -5, [SAMPLE_CARDS[0]], TODAY)).toEqual({ ok: false, reason: "invalid_banner" });
  });
});

describe("pullGacha", () => {
  const banner = makeBanner();

  it("uses the single and ten-pull prices", () => {
    expect(getPullCost(banner, 1)).toBe(100);
    expect(getPullCost(banner, 10)).toBe(900);
    const single = pullGacha(makeProgress({ crystals: 1000 }), banner, cardsById, 1, seededRandom(1), TODAY);
    const ten = pullGacha(makeProgress({ crystals: 1000 }), banner, cardsById, 10, seededRandom(1), TODAY);
    expect(single.ok && single.progress.crystals).toBe(900);
    expect(ten.ok && ten.progress.crystals).toBe(100);
    expect(ten.ok && ten.results).toHaveLength(10);
  });

  it("does not roll or charge when the player cannot afford the pull", () => {
    let rolls = 0;
    const outcome = pullGacha(makeProgress({ crystals: 899 }), banner, cardsById, 10, () => (rolls++, 0.5), TODAY);
    expect(outcome).toEqual({ ok: false, reason: "insufficient_crystals" });
    expect(rolls).toBe(0);
  });

  it("rejects pull counts other than 1 and 10", () => {
    const outcome = pullGacha(makeProgress({ crystals: 5000 }), banner, cardsById, 5 as never, Math.random, TODAY);
    expect(outcome).toEqual({ ok: false, reason: "invalid_pull_count" });
  });

  it("reports an unusable banner", () => {
    const outcome = pullGacha(makeProgress({ crystals: 5000 }), makeBanner({ cardIds: [] }), cardsById, 1, Math.random, TODAY);
    expect(outcome).toEqual({ ok: false, reason: "invalid_banner" });
  });
});
