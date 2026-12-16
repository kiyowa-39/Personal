import type { ScreenId } from "../types";
import { profileData } from "./profile";

export type MenuIconName =
  | "map" | "profile" | "archive" | "library" | "shop" | "stamp" | "bag"
  | "projects" | "gear" | "save" | "bell" | "code" | "story" | "docs" | "home";

export interface MenuItem {
  id: string;
  label: string;
  icon: MenuIconName;
  /** Tiles with the same number share a row, in the order listed here. */
  row: number;
  /** A large tile is twice as wide as a small one. */
  size: "large" | "small";
  decorativeText?: string;
  /** A screen inside the site ("home" closes the menu) or an external address. */
  destination?: ScreenId | { url: string };
  /** Shows a "!" while this kind of thing is waiting. */
  badge?: "gifts" | "missions" | "characters";
  disabled?: boolean;
}

const githubUrl = profileData.links.find((link) => link.label === "GitHub")?.url;

export const menuItems: MenuItem[] = [
  { id: "locations", label: "Locations", decorativeText: "CHANGE ROOM", icon: "map", row: 1, size: "large", destination: "locations" },
  { id: "profile", label: "Profile", decorativeText: "PROFILE", icon: "profile", row: 1, size: "large", destination: "about" },
  { id: "characters", label: "Character Archive", decorativeText: "CHARACTER ARCHIVE", icon: "archive", row: 2, size: "large", destination: "characters", badge: "characters" },
  { id: "library", label: "Article Library", decorativeText: "ARTICLE LIBRARY", icon: "library", row: 2, size: "large", destination: "show" },
  { id: "shop", label: "Crystal Shop", decorativeText: "CRYSTAL SHOP", icon: "shop", row: 3, size: "large", destination: "gacha" },
  { id: "achievements", label: "Stamps", decorativeText: "STAMP", icon: "stamp", row: 3, size: "small", destination: "missions", badge: "missions" },
  { id: "inventory", label: "Inventory", decorativeText: "INVENTORY", icon: "bag", row: 3, size: "small", destination: "inventory" },
  { id: "projects", label: "Projects", icon: "projects", row: 4, size: "small", destination: "projects" },
  { id: "settings", label: "Settings", icon: "gear", row: 4, size: "small", destination: "settings" },
  { id: "save", label: "Save Data", icon: "save", row: 4, size: "small", destination: "saveData" },
  { id: "notifications", label: "Notifications", icon: "bell", row: 4, size: "small", destination: "gifts", badge: "gifts" },
  { id: "github", label: "GitHub", icon: "code", row: 5, size: "small", destination: githubUrl ? { url: githubUrl } : undefined, disabled: !githubUrl },
  { id: "stories", label: "Story Archive", icon: "story", row: 5, size: "small", destination: "story" },
  { id: "documents", label: "Documents", icon: "docs", row: 5, size: "small", destination: "documents" },
  { id: "home", label: "Home", icon: "home", row: 5, size: "small", destination: "home" },
];
