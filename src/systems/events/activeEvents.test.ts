import { describe, expect, it } from "vitest";
import type { GameEvent } from "../../types";
import { getActiveEvents } from "./activeEvents";

const base: GameEvent = { id: "e", title: "", description: "", destination: "home", active: true };
const now = new Date("2026-06-15T12:00:00Z");

describe("getActiveEvents", () => {
  it("excludes inactive events", () => {
    expect(getActiveEvents([{ ...base, active: false }], now)).toHaveLength(0);
  });

  it("respects start and end dates", () => {
    const events = [
      { ...base, id: "future", startDate: "2026-07-01" },
      { ...base, id: "past", endDate: "2026-06-01" },
      { ...base, id: "current", startDate: "2026-06-01", endDate: "2026-07-01" },
    ];
    expect(getActiveEvents(events, now).map((event) => event.id)).toEqual(["current"]);
  });
});
