import { useNavigation } from "../../state/NavigationContext";
import { useProgress } from "../../state/ProgressContext";
import { gameContent } from "../../data";
import { getDateKey } from "../../systems/missions/dailyStats";
import { countClaimableMissions } from "../../systems/missions/missions";
import { getRankForExperience } from "../../systems/progression/rank";
import { countClaimableGifts } from "../../systems/rewards/gifts";
import {
  GiftIcon,
  GlobeIcon,
  MenuIcon,
  MissionIcon,
  SettingsIcon,
  ShowIcon,
} from "../Icons";
import { CrystalBalance } from "./CrystalBalance";
import { IconButton } from "./IconButton";

/** Top layer of the home screen: travel, profile, currency, shortcuts and the show hint. */
export function Hud() {
  const { progress } = useProgress();
  const { open } = useNavigation();
  const rank = getRankForExperience(progress.experience);
  const today = getDateKey(new Date());
  const hasClaimableMissions = countClaimableMissions(gameContent.missions, progress, gameContent, today) > 0;
  const hasClaimableGifts = countClaimableGifts(gameContent.gifts, progress, today) > 0;

  return (
    <header className="hud">
      <div className="hud__left">
        <IconButton label="Travel to another location" onClick={() => open("locations")} className="icon-button--round">
          <GlobeIcon />
        </IconButton>
        <div className="profile-card">
          <span className="profile-card__avatar" aria-hidden="true">
            {progress.playerName.charAt(0).toUpperCase()}
          </span>
          <span className="profile-card__text">
            <span className="profile-card__name">{progress.playerName}</span>
            <span className="profile-card__rank">Rank {rank}</span>
          </span>
        </div>
        <button type="button" className="hint-bubble" onClick={() => open("show")}>
          <span className="hint-bubble__tap">TAP!</span>
          <span className="hint-bubble__text">Read the latest writeups in Show.</span>
          <ShowIcon className="hint-bubble__icon" />
        </button>
      </div>

      <CrystalBalance />

      <nav className="hud__shortcuts" aria-label="Shortcuts">
        <IconButton label="Main menu" onClick={() => open("menu")} className="icon-button--round">
          <MenuIcon />
        </IconButton>
        <IconButton label="Gifts" onClick={() => open("gifts")} className="icon-button--round" hasBadge={hasClaimableGifts}>
          <GiftIcon />
        </IconButton>
        <IconButton label="Missions" onClick={() => open("missions")} className="icon-button--round" hasBadge={hasClaimableMissions}>
          <MissionIcon />
        </IconButton>
        <IconButton label="Settings" onClick={() => open("settings")} className="icon-button--round">
          <SettingsIcon />
        </IconButton>
      </nav>
    </header>
  );
}
