import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { gameContent } from "../data";
import { App } from "./App";

describe("App smoke test", () => {
  const html = renderToString(<App />);

  it("renders the home screen without crashing", () => {
    expect(html).toContain("home-screen");
    expect(html).toContain("Main navigation");
  });

  it("renders every starting NPC of the start location from data alone", () => {
    const startLocation = gameContent.locations.find((location) => location.unlockedByDefault);
    const expected = gameContent.characters.filter(
      (character) => character.location === startLocation?.id && character.initiallyVisible,
    );
    expect(expected.length).toBeGreaterThan(0);
    for (const character of expected) expect(html).toContain(`Talk to ${character.name}`);
  });

  it("renders the start location's interactive objects from data", () => {
    const startLocation = gameContent.locations.find((location) => location.unlockedByDefault);
    for (const object of startLocation?.objects ?? []) expect(html).toContain(`Inspect ${object.name}`);
  });

  it("does not render hidden NPCs before they are unlocked", () => {
    const hidden = gameContent.characters.filter((character) => !character.initiallyVisible);
    expect(hidden.length).toBeGreaterThan(0);
    for (const character of hidden) expect(html).not.toContain(`Talk to ${character.name}`);
  });
});
