import type { Card, Gift, GameContent, Mission, PlayerProgress, ScreenId, Settings } from "../types";
import { applyPull } from "../systems/gacha/gacha";
import { addDailyStat } from "../systems/missions/dailyStats";
import { claimMission } from "../systems/missions/missions";
import { claimGift } from "../systems/rewards/gifts";
import { addCrystals, spendCrystals } from "../systems/currency/currency";
import { discoverCharacter, recordDialogueRead } from "../systems/characterDiscovery/discovery";
import { discoverObject, visitLocation } from "../systems/exploration/exploration";
import { unlockBackground, unlockCharacter, unlockLocation } from "../systems/progression/unlocks";
import { createDefaultProgress } from "../systems/save/saveStorage";

export type ProgressAction =
  | { type: "addCrystals"; amount: number }
  | { type: "spendCrystals"; amount: number }
  | { type: "discoverCharacter"; characterId: string }
  | { type: "recordDialogueRead"; characterId: string; linesRead: number }
  | { type: "discoverObject"; objectId: string }
  | { type: "visitLocation"; locationId: string }
  | { type: "unlockCharacter"; characterId: string }
  | { type: "unlockBackground"; backgroundId: string }
  | { type: "unlockLocation"; locationId: string }
  | { type: "visitScreen"; screen: ScreenId }
  | { type: "recordConversation"; today: string }
  | { type: "addActiveSeconds"; seconds: number; today: string }
  | { type: "claimMission"; mission: Mission; content: GameContent; today: string }
  | { type: "claimGift"; gift: Gift; today: string }
  | { type: "applyPull"; cost: number; cards: Card[]; today: string }
  | { type: "setCurrentLocation"; locationId: string }
  | { type: "setLastBackground"; backgroundId: string }
  | { type: "setPreferredBackground"; locationId: string; backgroundId: string | null }
  | { type: "markArticleRead"; articleId: string }
  | { type: "updateSettings"; changes: Partial<Settings> }
  | { type: "replaceProgress"; progress: PlayerProgress }
  | { type: "resetProgress" };

/** The only place where player progress changes. UI components dispatch actions instead of editing data. */
export function progressReducer(progress: PlayerProgress, action: ProgressAction): PlayerProgress {
  switch (action.type) {
    case "addCrystals":
      return addCrystals(progress, action.amount);
    case "spendCrystals": {
      const result = spendCrystals(progress, action.amount);
      return result.ok ? result.progress : progress;
    }
    case "discoverCharacter":
      return discoverCharacter(progress, action.characterId);
    case "recordDialogueRead":
      return recordDialogueRead(progress, action.characterId, action.linesRead);
    case "discoverObject":
      return discoverObject(progress, action.objectId);
    case "visitLocation":
      return visitLocation(progress, action.locationId);
    case "unlockCharacter":
      return unlockCharacter(progress, action.characterId);
    case "unlockBackground":
      return unlockBackground(progress, action.backgroundId);
    case "unlockLocation":
      return unlockLocation(progress, action.locationId);
    case "visitScreen":
      return progress.visitedScreenIds.includes(action.screen)
        ? progress
        : { ...progress, visitedScreenIds: [...progress.visitedScreenIds, action.screen] };
    case "recordConversation":
      return addDailyStat(progress, "conversations", 1, action.today);
    case "addActiveSeconds":
      return addDailyStat(progress, "activeSeconds", action.seconds, action.today);
    case "claimMission":
      return claimMission(progress, action.mission, action.content, action.today);
    case "claimGift":
      return claimGift(progress, action.gift, action.today);
    case "applyPull": {
      const outcome = applyPull(progress, action.cost, action.cards, action.today);
      return outcome.ok ? outcome.progress : progress;
    }
    case "setCurrentLocation":
      return progress.currentLocationId === action.locationId
        ? progress
        : { ...progress, currentLocationId: action.locationId };
    case "setLastBackground":
      return progress.lastBackgroundId === action.backgroundId
        ? progress
        : { ...progress, lastBackgroundId: action.backgroundId };
    case "setPreferredBackground": {
      const preferredBackgroundIds = { ...progress.preferredBackgroundIds };
      if (action.backgroundId) preferredBackgroundIds[action.locationId] = action.backgroundId;
      else delete preferredBackgroundIds[action.locationId];
      return { ...progress, preferredBackgroundIds };
    }
    case "markArticleRead":
      return progress.readArticleIds.includes(action.articleId)
        ? progress
        : { ...progress, readArticleIds: [...progress.readArticleIds, action.articleId] };
    case "updateSettings":
      return { ...progress, settings: { ...progress.settings, ...action.changes } };
    case "replaceProgress":
      return action.progress;
    case "resetProgress":
      return createDefaultProgress();
  }
}
