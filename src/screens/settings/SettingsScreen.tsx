import { useState } from "react";
import { ConfirmDialog } from "../../components/dialogs/ConfirmDialog";
import { ScreenFrame } from "../../components/menus/ScreenFrame";
import { useNavigation } from "../../state/NavigationContext";
import { useProgress } from "../../state/ProgressContext";
import { gameContent } from "../../data";
import { isBackgroundUnlocked } from "../../systems/backgrounds/selectBackground";
import { resolveCurrentLocation } from "../../systems/exploration/locations";

export function SettingsScreen() {
  const { progress, updateSettings, resetProgress, setPreferredBackground } = useProgress();
  const { goHome } = useNavigation();
  const [isConfirmingReset, setIsConfirmingReset] = useState(false);
  const { reducedMotion, animationQuality, soundEnabled } = progress.settings;
  const location = resolveCurrentLocation(gameContent.locations, progress);
  const backgrounds = gameContent.backgrounds.filter(
    (background) => background.locationId === location?.id && isBackgroundUnlocked(background, progress),
  );

  const confirmReset = () => {
    resetProgress();
    setIsConfirmingReset(false);
    goHome();
  };

  return (
    <ScreenFrame title="Settings">
      <ul className="settings-list">
        <li className="settings-row">
          <span>
            <strong>Sound effects</strong>
            <small>Clicks, rewards and card reveals.</small>
          </span>
          <button
            type="button"
            className={`toggle ${soundEnabled ? "toggle--on" : ""}`}
            role="switch"
            aria-checked={soundEnabled}
            aria-label="Sound effects"
            onClick={() => updateSettings({ soundEnabled: !soundEnabled })}
          >
            {soundEnabled ? "On" : "Off"}
          </button>
        </li>
        {location && (
          <li className="settings-row">
            <span>
              <strong>Background</strong>
              <small>For {location.name}. Unlock more through missions.</small>
            </span>
            <select
              className="select"
              aria-label="Background"
              value={progress.preferredBackgroundIds[location.id] ?? ""}
              onChange={(event) => setPreferredBackground(location.id, event.target.value || null)}
            >
              <option value="">Random</option>
              {backgrounds.map((background) => (
                <option key={background.id} value={background.id}>
                  {background.name}
                </option>
              ))}
            </select>
          </li>
        )}
        <li className="settings-row">
          <span>
            <strong>Reduced motion</strong>
            <small>Turns off transitions and idle animations.</small>
          </span>
          <button
            type="button"
            className={`toggle ${reducedMotion ? "toggle--on" : ""}`}
            role="switch"
            aria-checked={reducedMotion}
            onClick={() => updateSettings({ reducedMotion: !reducedMotion })}
          >
            {reducedMotion ? "On" : "Off"}
          </button>
        </li>
        <li className="settings-row">
          <span>
            <strong>Animation quality</strong>
            <small>Low stops idle character animations.</small>
          </span>
          <button
            type="button"
            className="toggle toggle--wide"
            onClick={() => updateSettings({ animationQuality: animationQuality === "high" ? "low" : "high" })}
          >
            {animationQuality === "high" ? "High" : "Low"}
          </button>
        </li>
        <li className="settings-row">
          <span>
            <strong>Reset progress</strong>
            <small>Deletes crystals, discovered characters and unlocks.</small>
          </span>
          <button type="button" className="button button--danger" onClick={() => setIsConfirmingReset(true)}>
            Reset
          </button>
        </li>
      </ul>

      {isConfirmingReset && (
        <ConfirmDialog
          title="Reset all progress?"
          message="This cannot be undone. Your settings will also return to their defaults."
          confirmLabel="Reset progress"
          onConfirm={confirmReset}
          onCancel={() => setIsConfirmingReset(false)}
        />
      )}
    </ScreenFrame>
  );
}
