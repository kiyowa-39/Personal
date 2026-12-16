import { useCallback, useEffect, useMemo, useState } from "react";
import { BackgroundLayer } from "../../components/backgrounds/BackgroundLayer";
import { WorldView } from "../../components/backgrounds/WorldView";
import { NpcLayer } from "../../components/characters/NpcLayer";
import { DialogBox } from "../../components/dialogs/DialogBox";
import { Toast } from "../../components/dialogs/Toast";
import { EventBanner } from "../../components/events/EventBanner";
import { Hud } from "../../components/hud/Hud";
import { ObjectLayer } from "../../components/locations/ObjectLayer";
import { BottomNav } from "../../components/navigation/BottomNav";
import { gameContent } from "../../data";
import { useNavigation } from "../../state/NavigationContext";
import { useProgress } from "../../state/ProgressContext";
import {
  DISCOVERY_CRYSTAL_REWARD,
  countUndiscoveredCharacters,
  getVisibleCharacters,
  isCharacterDiscovered,
} from "../../systems/characterDiscovery/discovery";
import { getActiveEvents } from "../../systems/events/activeEvents";
import { OBJECT_DISCOVERY_CRYSTAL_REWARD } from "../../systems/exploration/exploration";
import { resolveCurrentLocation } from "../../systems/exploration/locations";
import type { InteractiveObject, ScreenId } from "../../types";
import { useCurrentBackground } from "./useCurrentBackground";

interface ActiveDialogue {
  /** Used as the React key so a new conversation always starts at its first line. */
  key: string;
  speakerName: string;
  lines: string[];
  /** Set for NPC conversations, so read lines are saved to the archive. */
  characterId?: string;
  afterScreen?: ScreenId;
}

/** Main area screen: background, NPCs and the game interface stacked as three layers. */
export function HomeScreen() {
  const { progress, discoverCharacter, discoverObject, recordConversation, recordDialogueRead, visitLocation } =
    useProgress();
  const { open } = useNavigation();
  const [activeDialogue, setActiveDialogue] = useState<ActiveDialogue | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const location = resolveCurrentLocation(gameContent.locations, progress);
  const locationId = location?.id ?? null;
  const background = useCurrentBackground(locationId);

  useEffect(() => {
    if (locationId) visitLocation(locationId);
  }, [locationId, visitLocation]);

  const visibleCharacters = locationId
    ? getVisibleCharacters(gameContent.characters, locationId, background, progress)
    : [];
  const focusX = visibleCharacters.length
    ? visibleCharacters.reduce((sum, character) => sum + character.position.x, 0) / visibleCharacters.length
    : 50;
  const activeEvents = useMemo(() => getActiveEvents(gameContent.events, new Date()), []);
  const sameLocationBackgroundPaths = gameContent.backgrounds
    .filter((item) => item.locationId === locationId)
    .map((item) => item.image);
  const badgeScreens: ScreenId[] =
    countUndiscoveredCharacters(gameContent.characters, progress) > 0 ? ["characters"] : [];

  const talkToCharacter = (characterId: string) => {
    const character = gameContent.characters.find((item) => item.id === characterId);
    if (!character) return;
    recordConversation();
    if (!isCharacterDiscovered(progress, characterId)) {
      discoverCharacter(characterId);
      setToastMessage(`${character.name} added to your archive  +${DISCOVERY_CRYSTAL_REWARD} crystals`);
    }
    setActiveDialogue({
      key: character.id,
      speakerName: character.name,
      lines: character.dialogue,
      characterId: character.id,
      afterScreen: character.afterDialogue,
    });
  };

  const inspectObject = (object: InteractiveObject) => {
    recordConversation();
    if (!progress.discoveredObjectIds.includes(object.id)) {
      discoverObject(object.id);
      setToastMessage(`Found: ${object.name}  +${OBJECT_DISCOVERY_CRYSTAL_REWARD} crystals`);
    }
    setActiveDialogue({ key: object.id, speakerName: object.name, lines: object.dialogue });
  };

  const characterIdInDialogue = activeDialogue?.characterId;
  const saveLineRead = useCallback(
    (lineIndex: number) => {
      if (characterIdInDialogue) recordDialogueRead(characterIdInDialogue, lineIndex + 1);
    },
    [characterIdInDialogue, recordDialogueRead],
  );

  const closeDialogue = useCallback(() => {
    const nextScreen = activeDialogue?.afterScreen;
    setActiveDialogue(null);
    if (nextScreen) open(nextScreen);
  }, [activeDialogue, open]);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  return (
    <main className="home-screen">
      <WorldView focusX={focusX} locationId={locationId}>
        <BackgroundLayer background={background} preloadPaths={sameLocationBackgroundPaths} />
        <ObjectLayer
          objects={location?.objects ?? []}
          discoveredIds={progress.discoveredObjectIds}
          onSelect={inspectObject}
        />
        <NpcLayer
          characters={visibleCharacters}
          discoveredIds={progress.discoveredCharacterIds}
          onSelect={talkToCharacter}
        />
      </WorldView>
      <Hud />
      <EventBanner events={activeEvents} reducedMotion={progress.settings.reducedMotion} />
      <BottomNav badgeScreens={badgeScreens} />
      {location && <p className="location-label">{location.name}</p>}
      {toastMessage && <Toast message={toastMessage} onDone={dismissToast} />}
      {activeDialogue && (
        <DialogBox
          key={activeDialogue.key}
          speakerName={activeDialogue.speakerName}
          lines={activeDialogue.lines}
          onClose={closeDialogue}
          onLineShown={saveLineRead}
        />
      )}
    </main>
  );
}
