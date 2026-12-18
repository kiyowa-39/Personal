import type { MenuItem } from "../../data/menu";
import { MenuArt } from "./MenuArt";

interface MenuTileProps {
  item: MenuItem;
  hasBadge: boolean;
  onSelect: (item: MenuItem) => void;
}

export function MenuTile({ item, hasBadge, onSelect }: MenuTileProps) {
  const firstLetter = item.label.charAt(0);
  const restOfLabel = item.label.slice(1);

  return (
    <button
      type="button"
      className={`menu-tile menu-tile--${item.size}`}
      data-menu-id={item.id}
      aria-label={item.disabled ? `${item.label}, coming soon` : item.label}
      disabled={item.disabled}
      onClick={() => onSelect(item)}
    >
      <span className="menu-tile__face">
        <span className="menu-tile__orb" aria-hidden="true" />
        <span className="menu-tile__spark" aria-hidden="true">✦</span>
        {item.decorativeText && (
          <span className="menu-tile__deco" aria-hidden="true">{item.decorativeText}</span>
        )}
        <MenuArt name={item.icon} />
      </span>
      <span className="menu-tile__label">
        <span className="menu-tile__label-first">{firstLetter}</span>
        {restOfLabel}
      </span>
      {item.disabled && <span className="menu-tile__soon">Soon</span>}
      {hasBadge && <span className="menu-tile__badge" role="img" aria-label="New">!</span>}
    </button>
  );
}
