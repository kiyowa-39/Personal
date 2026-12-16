import type { MenuItem } from "../../data/menu";
import { MenuTile } from "./MenuTile";

export interface MenuRowProps {
  items: MenuItem[];
  badges: ReadonlySet<string>;
  onSelect: (item: MenuItem) => void;
}

export function MenuRow({ items, badges, onSelect }: MenuRowProps) {
  const isTall = items.some((item) => item.size === "large");
  return (
    <div className={`menu-row ${isTall ? "menu-row--tall" : ""}`}>
      {items.map((item) => (
        <MenuTile key={item.id} item={item} hasBadge={!!item.badge && badges.has(item.badge)} onSelect={onSelect} />
      ))}
    </div>
  );
}
