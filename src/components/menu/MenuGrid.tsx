import type { MenuItem } from "../../data/menu";
import { MenuRow, type MenuRowProps } from "./MenuRow";

export function MenuGrid({ items, ...rowProps }: MenuRowProps) {
  const rows = [...new Set(items.map((item: MenuItem) => item.row))].sort((a, b) => a - b);
  return (
    <div className="menu-grid">
      {rows.map((row) => (
        <MenuRow key={row} items={items.filter((item) => item.row === row)} {...rowProps} />
      ))}
    </div>
  );
}
