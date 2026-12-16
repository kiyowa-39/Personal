import { Suspense, lazy, useEffect, useRef, useState } from "react";
import { GameMenu } from "../components/menu/GameMenu";
import { ScreenFrame } from "../components/menus/ScreenFrame";
import { ErrorBoundary } from "../components/status/ErrorBoundary";
import { LoadingIndicator } from "../components/status/LoadingIndicator";
import { useNavigation } from "../state/NavigationContext";
import type { ScreenId } from "../types";
import { AboutScreen } from "./about/AboutScreen";
import { CharactersScreen } from "./characters/CharactersScreen";
import { GachaScreen } from "./gacha/GachaScreen";
import { GiftsScreen } from "./gifts/GiftsScreen";
import { LocationsScreen } from "./locations/LocationsScreen";
import { MissionsScreen } from "./missions/MissionsScreen";
import { ProjectsScreen } from "./projects/ProjectsScreen";
import { SettingsScreen } from "./settings/SettingsScreen";
import { SaveDataScreen } from "./settings/SaveDataScreen";

// Screens that need the Markdown renderer are downloaded the first time they are opened.
const ShowScreen = lazy(() => import("./show/ShowScreen").then((module) => ({ default: module.ShowScreen })));
const StoryScreen = lazy(() => import("./story/StoryScreen").then((module) => ({ default: module.StoryScreen })));

const EXIT_DURATION_MS = 250;

function renderScreen(screen: ScreenId) {
  switch (screen) {
    case "home":
      return null;
    case "menu":
      return <GameMenu />;
    case "locations":
      return <LocationsScreen />;
    case "inventory":
      return <GachaScreen initialTab="collection" />;
    case "characters":
      return <CharactersScreen />;
    case "gacha":
      return <GachaScreen />;
    case "missions":
      return <MissionsScreen />;
    case "gifts":
      return <GiftsScreen />;
    case "settings":
      return <SettingsScreen />;
    case "saveData":
      return <SaveDataScreen />;
    case "documents":
      return <StoryScreen initialTab="documents" />;
    case "about":
      return <AboutScreen />;
    case "projects":
      return <ProjectsScreen />;
    case "story":
      return <StoryScreen />;
    // The reader is drawn by the Show screen, on top of its list.
    case "show":
    case "article":
      return <ShowScreen />;
  }
}

/**
 * Draws the screen on top of the navigation stack above the home screen.
 * When returning home, the closing screen stays on stage briefly so it can fade out.
 */
export function ScreenHost() {
  const { currentScreen } = useNavigation();
  const [leavingScreen, setLeavingScreen] = useState<ScreenId | null>(null);
  const previousScreen = useRef<ScreenId>("home");

  useEffect(() => {
    const previous = previousScreen.current;
    previousScreen.current = currentScreen;
    if (currentScreen !== "home" || previous === "home") return;

    setLeavingScreen(previous);
    const timer = window.setTimeout(() => setLeavingScreen(null), EXIT_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [currentScreen]);

  const isLeaving = currentScreen === "home" && leavingScreen !== null;
  const screenToShow = isLeaving ? leavingScreen : currentScreen;
  if (!screenToShow || screenToShow === "home") return null;

  // "show" and "article" share a key so the Show screen is not rebuilt when the reader opens.
  const boundaryKey = screenToShow === "article" ? "show" : screenToShow;

  return (
    <div className={`screen-layer ${isLeaving ? "screen-layer--leaving" : ""}`}>
      <ErrorBoundary
        key={boundaryKey}
        fallback={
          <ScreenFrame title="Something went wrong">
            <p className="placeholder-text">This screen could not be loaded. Refresh the page to try again.</p>
          </ScreenFrame>
        }
      >
        <Suspense
          fallback={
            <ScreenFrame title="Loading">
              <LoadingIndicator />
            </ScreenFrame>
          }
        >
          {renderScreen(screenToShow)}
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
