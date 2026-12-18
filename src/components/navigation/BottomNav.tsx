import type { ComponentType, CSSProperties } from "react";
import { useRipple } from "../../hooks/useRipple";
import { useNavigation } from "../../state/NavigationContext";
import type { ScreenId } from "../../types";
import { CharactersIcon, GachaIcon, HouseIcon, ShowIcon, StoryIcon } from "../Icons";
import { NotificationBadge } from "../hud/NotificationBadge";

interface NavItem {
  screen: ScreenId;
  label: string;
  eyebrow: string;
  Icon: ComponentType<{ className?: string }>;
  primary?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { screen: "gacha", label: "Gacha", eyebrow: "GACHA", Icon: GachaIcon },
  { screen: "characters", label: "Characters", eyebrow: "MEMBERS", Icon: CharactersIcon },
  { screen: "story", label: "Story", eyebrow: "STORY", Icon: StoryIcon },
  { screen: "about", label: "MySekai", eyebrow: "MY SEKAI", Icon: HouseIcon },
  { screen: "show", label: "Show", eyebrow: "LIVE", Icon: ShowIcon, primary: true },
];

interface BottomNavProps {
  /** Screens that should show a notification badge. */
  badgeScreens: ScreenId[];
}

/** Right-side staggered column of skewed parallelogram navigation buttons. */
export function BottomNav({ badgeScreens }: BottomNavProps) {
  const { open } = useNavigation();
  const { ripples, trigger, finish } = useRipple();

  return (
    <nav className="bottom-nav" aria-label="Main navigation">
      {NAV_ITEMS.map(({ screen, label, eyebrow, Icon, primary }, index) => {
        const ripple = ripples[screen];
        return (
          <button
            key={screen}
            type="button"
            className={`bottom-nav__item ${primary ? "bottom-nav__item--primary" : ""}`}
            style={{ "--nav-index": index } as CSSProperties}
            onClick={() => {
              trigger(screen);
              open(screen);
            }}
          >
            <span className="bottom-nav__inner">
              <span className="bottom-nav__eyebrow">{eyebrow}</span>
              <span className="bottom-nav__main">
                <Icon className="bottom-nav__icon" />
                <span className="bottom-nav__label">{label}</span>
              </span>
              <NotificationBadge visible={badgeScreens.includes(screen)} />
            </span>
            {ripple !== undefined && (
              <span
                key={ripple}
                className="click-ripple click-ripple--nav"
                aria-hidden="true"
                onAnimationEnd={() => finish(screen, ripple)}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
