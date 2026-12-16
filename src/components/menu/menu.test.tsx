import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { menuItems, type MenuItem } from "../../data/menu";
import { profileData } from "../../data/profile";
import { NavigationProvider } from "../../state/NavigationContext";
import { ProgressProvider } from "../../state/ProgressContext";
import type { ScreenId } from "../../types";
import { GameMenu } from "./GameMenu";

const KNOWN_SCREENS: ScreenId[] = [
  "home", "menu", "locations", "gacha", "inventory", "characters", "story", "show",
  "missions", "gifts", "settings", "saveData", "documents", "about", "projects", "article",
];

const itemsInRow = (row: number) => menuItems.filter((item) => item.row === row);
const sizesInRow = (row: number) => itemsInRow(row).map((item) => item.size);

describe("menu configuration", () => {
  it("uses unique ids and arranges the five reference rows", () => {
    expect(new Set(menuItems.map((item) => item.id)).size).toBe(menuItems.length);
    expect(sizesInRow(1)).toEqual(["large", "large"]);
    expect(sizesInRow(2)).toEqual(["large", "large"]);
    expect(sizesInRow(3)).toEqual(["large", "small", "small"]);
    expect(sizesInRow(4)).toEqual(["small", "small", "small", "small"]);
    expect(sizesInRow(5)).toEqual(["small", "small", "small", "small"]);
  });

  it("gives every enabled tile a reachable destination", () => {
    for (const item of menuItems.filter((entry) => !entry.disabled)) {
      expect(item.destination, item.id).toBeDefined();
      if (typeof item.destination === "string") {
        expect(KNOWN_SCREENS, item.id).toContain(item.destination);
      } else {
        expect(item.destination?.url, item.id).toMatch(/^https:\/\//);
      }
    }
  });

  it("ships with no disabled tiles, including a working GitHub link", () => {
    expect(menuItems.filter((item) => item.disabled)).toEqual([]);
    const githubTile = menuItems.find((item) => item.id === "github");
    const githubLink = profileData.links.find((link) => link.label === "GitHub");
    expect(githubLink?.url).toMatch(/^https:\/\//);
    expect(githubTile?.destination).toEqual({ url: githubLink?.url });
  });

  it("orders rows and tiles by their configuration", () => {
    const reordered: MenuItem[] = [
      { id: "b", label: "B", icon: "home", row: 2, size: "large", destination: "home" },
      { id: "a", label: "A", icon: "map", row: 1, size: "large", destination: "locations" },
    ];
    const html = renderToString(
      <ProgressProvider>
        <NavigationProvider>
          <GameMenu items={reordered} />
        </NavigationProvider>
      </ProgressProvider>,
    );
    expect(html.indexOf('data-menu-id="a"')).toBeLessThan(html.indexOf('data-menu-id="b"'));
  });
});

describe("GameMenu", () => {
  const html = renderToString(
    <ProgressProvider>
      <NavigationProvider>
        <GameMenu />
      </NavigationProvider>
    </ProgressProvider>,
  );

  it("renders every configured tile and the close button", () => {
    for (const item of menuItems) expect(html).toContain(`data-menu-id="${item.id}"`);
    expect(html).toContain('aria-label="Close menu"');
    expect(html.match(/data-menu-id=/g)).toHaveLength(menuItems.length);
  });

  it("shows labels, decorative text and badges from data", () => {
    for (const item of menuItems) {
      expect(html).toContain(item.label);
      if (item.decorativeText) expect(html).toContain(item.decorativeText);
    }
    // The welcome gift, claimable missions and undiscovered characters start with badges.
    expect(html).toContain('aria-label="New"');
  });
});
