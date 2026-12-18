import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AmbientCanvas } from "../../components/backgrounds/AmbientCanvas";
import { BackgroundLayer } from "../../components/backgrounds/BackgroundLayer";
import { WorldView } from "../../components/backgrounds/WorldView";
import { NpcLayer } from "../../components/characters/NpcLayer";
import { DialogBox, type DialogueReaction } from "../../components/dialogs/DialogBox";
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
import { pickCharacterDialogueSet } from "../../systems/dialogue/dialoguePicker";
import { getSeenDialogueIndices, markDialogueSeen } from "../../systems/dialogue/dialogueHistory";
import { OBJECT_DISCOVERY_CRYSTAL_REWARD } from "../../systems/exploration/exploration";
import { resolveCurrentLocation } from "../../systems/exploration/locations";
import { getDateKey } from "../../systems/missions/dailyStats";
import type { Conversation, InteractiveObject, ScreenId } from "../../types";
import { useCurrentBackground } from "./useCurrentBackground";
import { useNpcDirector } from "./useNpcDirector";

const EMPTY_CONVERSATIONS: Conversation[] = [];

interface ActiveDialogue {
  /** Used as the React key so a new conversation always starts at its first line. */
  key: string;
  speakerName: string;
  lines: string[];
  /** Set for NPC conversations, so read lines are saved to the archive. */
  characterId?: string;
  /** Reaction sprite for NPC conversations: a reaction GIF, or an animated normal image. */
  reaction?: DialogueReaction;
  afterScreen?: ScreenId;
}

function getDialogueReaction(character: (typeof gameContent.characters)[number]): DialogueReaction {
  if (character.reactionGif) {
    return { image: character.reactionGif, style: character.reactionStyle ?? "squish", isGif: true };
  }
  return {
    image: character.altSprite ?? character.sprite,
    style: character.reactionStyle ?? "squish",
    isGif: false,
  };
}

/** Main area screen: background, NPCs and the game interface stacked as three layers. */
export function HomeScreen() {
  const { progress, discoverCharacter, discoverObject, recordConversation, recordDialogueRead, visitLocation } =
    useProgress();
  const { open, currentScreen } = useNavigation();
  const [activeDialogue, setActiveDialogue] = useState<ActiveDialogue | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [backgroundRefresh, setBackgroundRefresh] = useState(0);

  const location = resolveCurrentLocation(gameContent.locations, progress);
  const locationId = location?.id ?? null;
  const background = useCurrentBackground(locationId, backgroundRefresh);

  // When the visitor comes back to the home screen (or back to this tab), sometimes swap the background.
  const previousScreenRef = useRef(currentScreen);
  useEffect(() => {
    const previous = previousScreenRef.current;
    previousScreenRef.current = currentScreen;
    if (currentScreen === "home" && previous !== "home") {
      setBackgroundRefresh((count) => count + 1);
    }
  }, [currentScreen]);

  useEffect(() => {
    let wasHidden = document.visibilityState === "hidden";
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        wasHidden = true;
      } else if (wasHidden) {
        wasHidden = false;
        setBackgroundRefresh((count) => count + 1);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  useEffect(() => {
    if (locationId) visitLocation(locationId);
  }, [locationId, visitLocation]);

  const visibleCharacters = locationId
    ? getVisibleCharacters(gameContent.characters, locationId, background, progress)
    : [];
  const npcViews = useNpcDirector({
    characters: visibleCharacters,
    conversations: gameContent.conversations ?? EMPTY_CONVERSATIONS,
    locationId,
    reducedMotion: progress.settings.reducedMotion,
    paused: currentScreen !== "home" && currentScreen !== "menu",
  });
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
    const todayKey = getDateKey(new Date());
    const conversationCount = progress.daily.dateKey === todayKey ? progress.daily.conversations : 0;
    const picked = pickCharacterDialogueSet(character, {
      dateKey: todayKey,
      conversationCount,
      hasReadIntro: (progress.dialogueProgress[characterId] ?? 0) >= character.dialogue.length,
      seenIndices: getSeenDialogueIndices(characterId, todayKey),
    });
    if (picked.index >= 0) markDialogueSeen(characterId, todayKey, picked.index);
    const lines = picked.lines;
    recordConversation();
    if (!isCharacterDiscovered(progress, characterId)) {
      discoverCharacter(characterId);
      setToastMessage(`${character.name} added to your archive  +${DISCOVERY_CRYSTAL_REWARD} crystals`);
    }
    setActiveDialogue({
      key: `${character.id}-${todayKey}-${conversationCount}`,
      speakerName: character.name,
      lines,
      characterId: character.id,
      reaction: getDialogueReaction(character),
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
        <AmbientCanvas />
        <ObjectLayer
          objects={location?.objects ?? []}
          discoveredIds={progress.discoveredObjectIds}
          onSelect={inspectObject}
        />
        <NpcLayer
          views={npcViews}
          discoveredIds={progress.discoveredCharacterIds}
          reducedMotion={progress.settings.reducedMotion}
          onSelect={talkToCharacter}
        />
      </WorldView>
      <div className="world-pan-hint" aria-hidden="true">
        ← Drag or scroll to look around →
      </div>
      <Hud />
      <EventBanner events={activeEvents} reducedMotion={progress.settings.reducedMotion} />
      <BottomNav badgeScreens={badgeScreens} />
      {toastMessage && <Toast message={toastMessage} onDone={dismissToast} />}
      {activeDialogue && (
        <DialogBox
          key={activeDialogue.key}
          speakerName={activeDialogue.speakerName}
          lines={activeDialogue.lines}
          reaction={activeDialogue.reaction}
          onClose={closeDialogue}
          onLineShown={saveLineRead}
        />
      )}
    </main>
  );
}
