import { gameContent } from "../../data";
import { menuItems, type MenuItem } from "../../data/menu";
import { useNavigation } from "../../state/NavigationContext";
import { useProgress } from "../../state/ProgressContext";
import { countUndiscoveredCharacters } from "../../systems/characterDiscovery/discovery";
import { getDateKey } from "../../systems/missions/dailyStats";
import { countClaimableMissions } from "../../systems/missions/missions";
import { countClaimableGifts } from "../../systems/rewards/gifts";
import { MenuGrid } from "./MenuGrid";
import { MenuOverlay } from "./MenuOverlay";

/** `items` defaults to the config in data/menu.ts; tests can pass a different list. */
export function GameMenu({ items = menuItems }: { items?: MenuItem[] }) {
  const { open, back, goHome } = useNavigation();
  const { progress } = useProgress();
  const today = getDateKey(new Date());

  const badges = new Set<string>();
  if (countClaimableGifts(gameContent.gifts, progress, today) > 0) badges.add("gifts");
  if (countClaimableMissions(gameContent.missions, progress, gameContent, today) > 0) badges.add("missions");
  if (countUndiscoveredCharacters(gameContent.characters, progress) > 0) badges.add("characters");

  const select = ({ destination }: MenuItem) => {
    if (!destination) return;
    if (typeof destination !== "string") {
      window.open(destination.url, "_blank", "noopener,noreferrer");
    }
    goHome(); // close the menu first, so "back" from the next screen returns home
    if (typeof destination === "string" && destination !== "home") open(destination);
  };

  return (
    <MenuOverlay onClose={back}>
      <MenuGrid items={items} badges={badges} onSelect={select} />
    </MenuOverlay>
  );
}
