import { assetUrl } from "../../utils/assetPath";
import { useNavigation } from "../../state/NavigationContext";
import { useProgress } from "../../state/ProgressContext";
import { gameContent } from "../../data";
import { resolveCurrentLocation } from "../../systems/exploration/locations";
import { getDateKey } from "../../systems/missions/dailyStats";
import { countClaimableMissions } from "../../systems/missions/missions";
import { getRankForExperience } from "../../systems/progression/rank";
import { countClaimableGifts } from "../../systems/rewards/gifts";
import {
  CodeIcon,
  GiftIcon,
  GlobeIcon,
  MenuIcon,
  MissionIcon,
  SettingsIcon,
  ShowIcon,
  SpeakerIcon,
  SpeakerOffIcon,
} from "../Icons";
import { CrystalBalance } from "./CrystalBalance";
import { IconButton } from "./IconButton";

/**
 * Top layer of the home screen: the skewed player banner on the left, the translucent
 * utility bar on the right and the Show hint bubble tucked beneath the banner.
 */
export function Hud() {
  const { progress, updateSettings } = useProgress();
  const { open } = useNavigation();
  const profile = gameContent.profile;
  const rank = getRankForExperience(progress.experience);
  const today = getDateKey(new Date());
  const location = resolveCurrentLocation(gameContent.locations, progress);
  const hasClaimableMissions = countClaimableMissions(gameContent.missions, progress, gameContent, today) > 0;
  const hasClaimableGifts = countClaimableGifts(gameContent.gifts, progress, today) > 0;
  const soundEnabled = progress.settings.soundEnabled;
  const socialLinks = profile.links.filter((link) => link.url);

  return (
    <header className="hud">
      <div className="hud__top">
        <div className="hud__profile">
          <div className="profile-banner">
            <div className="profile-banner__inner">
              <div className="profile-banner__avatar-wrap">
                <button
                  type="button"
                  className="profile-banner__avatar"
                  onClick={() => open("about")}
                  aria-label={`Open ${profile.name}'s profile`}
                  title="About me"
                >
                  {profile.avatar ? (
                    <img src={assetUrl(profile.avatar)} alt="" draggable={false} />
                  ) : (
                    <span aria-hidden="true">{profile.name.charAt(0)}</span>
                  )}
                </button>
                <span className="profile-banner__rank" aria-label={`Rank ${rank}`}>
                  <span className="profile-banner__rank-label">RANK</span>
                  <span className="profile-banner__rank-value">{rank}</span>
                </span>
              </div>

              <div className="profile-banner__body">
                <span className="profile-banner__eyebrow">SEKAI PORTFOLIO</span>
                <div className="profile-banner__title-row">
                  <span className="profile-banner__name">{profile.name}</span>
                  <span className="profile-banner__live">
                    <span className="profile-banner__live-dot" aria-hidden="true" />
                    ONLINE
                  </span>
                </div>
                <p className="profile-banner__tagline">{profile.tagline}</p>
                <div className="profile-banner__status">
                  <button
                    type="button"
                    className="location-pill"
                    onClick={() => open("locations")}
                    aria-label={`Travel to another location. Current location: ${location?.name ?? "Sekai"}`}
                  >
                    <span className="location-pill__icon" aria-hidden="true">
                      <GlobeIcon />
                    </span>
                    <span className="location-pill__name">{location?.name ?? "Sekai"}</span>
                  </button>
                  <button type="button" className="profile-banner__profile-link" onClick={() => open("about")}>
                    <span>PROFILE</span>
                    <span aria-hidden="true">›</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="utility-bar" role="group" aria-label="Utility shortcuts">
          <div className="currency-cluster">
            <CrystalBalance />
            <button
              type="button"
              className="currency-plus"
              onClick={() => open("gacha")}
              aria-label="Open the Crystal Shop"
            >
              +
            </button>
          </div>

          {socialLinks.map((link) => (
            <a
              key={link.label}
              className="icon-button icon-button--pill utility-link"
              href={link.url}
              target="_blank"
              rel="noreferrer"
              aria-label={`${link.label} (opens in a new tab)`}
              title={link.label}
            >
              <CodeIcon />
              <span>{link.label}</span>
            </a>
          ))}

          <IconButton
            label={soundEnabled ? "Turn sound off" : "Turn sound on"}
            pressed={soundEnabled}
            onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
            className={`icon-button--round ${soundEnabled ? "icon-button--on" : ""}`}
          >
            {soundEnabled ? <SpeakerIcon /> : <SpeakerOffIcon />}
          </IconButton>
          <IconButton
            label="Gifts"
            onClick={() => open("gifts")}
            className="icon-button--round"
            hasBadge={hasClaimableGifts}
          >
            <GiftIcon />
          </IconButton>
          <IconButton
            label="Missions"
            onClick={() => open("missions")}
            className="icon-button--round"
            hasBadge={hasClaimableMissions}
          >
            <MissionIcon />
          </IconButton>
          <IconButton label="Settings" onClick={() => open("settings")} className="icon-button--round">
            <SettingsIcon />
          </IconButton>
          <IconButton label="Main menu" onClick={() => open("menu")} className="icon-button--round icon-button--menu">
            <MenuIcon />
          </IconButton>
        </div>
      </div>

      <button type="button" className="hint-bubble" onClick={() => open("show")}>
        <span className="hint-bubble__tap">TAP!</span>
        <span className="hint-bubble__text">Read the latest writeups in Show.</span>
        <ShowIcon className="hint-bubble__icon" />
      </button>
    </header>
  );
}
