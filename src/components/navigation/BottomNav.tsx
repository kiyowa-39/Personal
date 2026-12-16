import type { ComponentType } from "react";
import { useNavigation } from "../../state/NavigationContext";
import type { ScreenId } from "../../types";
import { CharactersIcon, GachaIcon, ShowIcon, StoryIcon } from "../Icons";
import { NotificationBadge } from "../hud/NotificationBadge";

interface BottomNavItem {
  screen: ScreenId;
  label: string;
  Icon: ComponentType<{ className?: string }>;
}

const BOTTOM_NAV_ITEMS: BottomNavItem[] = [
  { screen: "gacha", label: "Gacha", Icon: GachaIcon },
  { screen: "characters", label: "Characters", Icon: CharactersIcon },
  { screen: "story", label: "Story", Icon: StoryIcon },
  { screen: "show", label: "Show", Icon: ShowIcon },
];

interface BottomNavProps {
  /** Screens that should show a notification badge. */
  badgeScreens: ScreenId[];
}

export function BottomNav({ badgeScreens }: BottomNavProps) {
  const { open } = useNavigation();

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {BOTTOM_NAV_ITEMS.map(({ screen, label, Icon }) => (
        <button key={screen} type="button" className="bottom-nav__item" onClick={() => open(screen)}>
          <Icon className="bottom-nav__icon" />
          <span>{label}</span>
          <NotificationBadge visible={badgeScreens.includes(screen)} />
        </button>
      ))}
    </nav>
  );
}
