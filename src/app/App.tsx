import { useEffect } from "react";
import { useActiveTime } from "../hooks/useActiveTime";
import { useClickSound } from "../hooks/useClickSound";
import { HomeScreen } from "../screens/home/HomeScreen";
import { ScreenHost } from "../screens/ScreenHost";
import { setSoundEnabled } from "../systems/audio/sound";
import { NavigationProvider, useNavigation } from "../state/NavigationContext";
import { ProgressProvider, useProgress } from "../state/ProgressContext";

/** Exposes display settings to the stylesheets as attributes on the root element. */
function useApplySettings() {
  const { settings } = useProgress().progress;
  useEffect(() => {
    setSoundEnabled(settings.soundEnabled);
    const root = document.documentElement;
    root.dataset.reducedMotion = String(settings.reducedMotion);
    root.dataset.animationQuality = settings.animationQuality;
  }, [settings]);
}

/** Records every screen the player opens, so "visit this page" missions complete on their own. */
function useScreenVisitTracking() {
  const { currentScreen } = useNavigation();
  const { visitScreen } = useProgress();
  useEffect(() => {
    if (currentScreen !== "home") visitScreen(currentScreen);
  }, [currentScreen, visitScreen]);
}

function Game() {
  useApplySettings();
  useActiveTime();
  useScreenVisitTracking();
  useClickSound();
  const { currentScreen } = useNavigation();
  // Idle animations pause while a full screen hides the home scene.
  const isHomeCovered = currentScreen !== "home" && currentScreen !== "menu";
  return (
    <div className="stage" data-covered={isHomeCovered}>
      <HomeScreen />
      <ScreenHost />
    </div>
  );
}

export function App() {
  return (
    <ProgressProvider>
      <NavigationProvider>
        <Game />
      </NavigationProvider>
    </ProgressProvider>
  );
}
