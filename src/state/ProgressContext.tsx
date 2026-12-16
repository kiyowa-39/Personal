import { createContext, useContext, useEffect, useMemo, useReducer, useRef, type ReactNode } from "react";
import { gameContent } from "../data";
import type { PlayerProgress, ScreenId, Settings } from "../types";
import {
  TEN_PULL_COUNT,
  applyPull,
  drawCards,
  getPullCost,
  type PullCount,
  type PullOutcome,
  type RandomSource,
} from "../systems/gacha/gacha";
import { getDateKey } from "../systems/missions/dailyStats";
import { clearSave, createDefaultProgress, loadProgress, saveProgress } from "../systems/save/saveStorage";
import { progressReducer } from "./progressReducer";

interface ProgressContextValue {
  progress: PlayerProgress;
  discoverCharacter: (characterId: string) => void;
  recordDialogueRead: (characterId: string, linesRead: number) => void;
  discoverObject: (objectId: string) => void;
  visitLocation: (locationId: string) => void;
  visitScreen: (screen: ScreenId) => void;
  recordConversation: () => void;
  addActiveSeconds: (seconds: number) => void;
  claimMission: (missionId: string) => void;
  claimGift: (giftId: string) => void;
  /** Rolls and pays for a gacha pull right away and returns what was drawn. Nothing changes on failure. */
  pullGacha: (bannerId: string, count: PullCount, random?: RandomSource) => PullOutcome;
  setCurrentLocation: (locationId: string) => void;
  setLastBackground: (backgroundId: string) => void;
  updateSettings: (changes: Partial<Settings>) => void;
  /** Pass null to go back to a random background. */
  setPreferredBackground: (locationId: string, backgroundId: string | null) => void;
  markArticleRead: (articleId: string) => void;
  resetProgress: () => void;
  replaceProgress: (progress: PlayerProgress) => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

const today = () => getDateKey(new Date());

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, dispatch] = useReducer(progressReducer, undefined, loadProgress);

  // Always holds the newest progress, including pulls that have not been rendered yet.
  const latestProgress = useRef(progress);
  latestProgress.current = progress;

  // Every change goes through this single save call.
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Action functions never change, so components can safely use them in effect dependencies.
  const actions = useMemo(
    () => ({
      discoverCharacter: (characterId: string) => dispatch({ type: "discoverCharacter", characterId }),
      recordDialogueRead: (characterId: string, linesRead: number) =>
        dispatch({ type: "recordDialogueRead", characterId, linesRead }),
      discoverObject: (objectId: string) => dispatch({ type: "discoverObject", objectId }),
      visitLocation: (locationId: string) => dispatch({ type: "visitLocation", locationId }),
      visitScreen: (screen: ScreenId) => dispatch({ type: "visitScreen", screen }),
      recordConversation: () => dispatch({ type: "recordConversation", today: today() }),
      addActiveSeconds: (seconds: number) => dispatch({ type: "addActiveSeconds", seconds, today: today() }),
      claimMission: (missionId: string) => {
        const mission = gameContent.missions.find((item) => item.id === missionId);
        if (mission) dispatch({ type: "claimMission", mission, content: gameContent, today: today() });
      },
      claimGift: (giftId: string) => {
        const gift = gameContent.gifts.find((item) => item.id === giftId);
        if (gift) dispatch({ type: "claimGift", gift, today: today() });
      },
      pullGacha: (bannerId: string, count: PullCount, random: RandomSource = Math.random): PullOutcome => {
        const banner = gameContent.banners.find((item) => item.id === bannerId);
        if (!banner || !banner.active) return { ok: false, reason: "invalid_banner" };
        if (count !== 1 && count !== TEN_PULL_COUNT) return { ok: false, reason: "invalid_pull_count" };

        const cardsById = new Map(gameContent.cards.map((card) => [card.id, card]));
        const cost = getPullCost(banner, count);
        if (latestProgress.current.crystals < cost) return { ok: false, reason: "insufficient_crystals" };

        const cards = drawCards(banner, cardsById, count, random);
        const outcome = applyPull(latestProgress.current, cost, cards, today());
        if (!outcome.ok) return outcome;

        // Updating the ref now means a second pull started before the next render sees the lower balance.
        latestProgress.current = outcome.progress;
        dispatch({ type: "applyPull", cost, cards, today: today() });
        return outcome;
      },
      setCurrentLocation: (locationId: string) => dispatch({ type: "setCurrentLocation", locationId }),
      setLastBackground: (backgroundId: string) => dispatch({ type: "setLastBackground", backgroundId }),
      updateSettings: (changes: Partial<Settings>) => dispatch({ type: "updateSettings", changes }),
      setPreferredBackground: (locationId: string, backgroundId: string | null) =>
        dispatch({ type: "setPreferredBackground", locationId, backgroundId }),
      markArticleRead: (articleId: string) => dispatch({ type: "markArticleRead", articleId }),
      resetProgress: () => {
        const defaults = createDefaultProgress();
        latestProgress.current = defaults;
        clearSave();
        dispatch({ type: "resetProgress" });
      },
      replaceProgress: (nextProgress: PlayerProgress) => {
        latestProgress.current = nextProgress;
        dispatch({ type: "replaceProgress", progress: nextProgress });
      },
    }),
    [],
  );

  const value = useMemo(() => ({ progress, ...actions }), [progress, actions]);
  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("useProgress must be used inside ProgressProvider");
  return context;
}
