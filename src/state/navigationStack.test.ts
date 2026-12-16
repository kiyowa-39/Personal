import { describe, expect, it } from "vitest";
import { getCurrentScreen, goBack, openScreen } from "./navigationStack";

describe("navigation stack", () => {
  it("starts at home and opens screens on top", () => {
    const stack = openScreen(openScreen([], "menu"), "settings");
    expect(getCurrentScreen(stack)).toBe("settings");
  });

  it("goes back one screen at a time", () => {
    const stack = goBack(openScreen(openScreen([], "menu"), "settings"));
    expect(getCurrentScreen(stack)).toBe("menu");
    expect(getCurrentScreen(goBack(stack))).toBe("home");
  });

  it("ignores opening the current screen twice", () => {
    const stack = openScreen([], "show");
    expect(openScreen(stack, "show")).toBe(stack);
  });

  it("clears the stack when opening home", () => {
    expect(openScreen(["menu", "settings"], "home")).toEqual([]);
  });

  it("stays at home when going back from home", () => {
    expect(goBack([])).toEqual([]);
  });
});
