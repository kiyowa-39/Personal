import type { ArticleCategory, GameContent, Mission, MissionMetric, PlayerProgress } from "../../types";
import { claimReward, isRewardClaimed } from "../rewards/rewards";
import { getDailyStats } from "./dailyStats";

export type MissionStatus = "in_progress" | "claimable" | "claimed";

export interface MissionProgress {
  current: number;
  target: number;
  status: MissionStatus;
}

export const missionClaimId = (mission: Mission) => `mission:${mission.id}`;

/** Daily missions can be claimed once per day, every other mission once in total. */
export const getMissionCycle = (mission: Mission) => (mission.category === "daily" ? "daily" : "once");

/** How many items exist for metrics that can use the target "all". */
function getMetricTotal(metric: MissionMetric, content: GameContent, category?: ArticleCategory): number {
  const objects = content.locations.flatMap((location) => location.objects ?? []);
  switch (metric) {
    case "charactersDiscovered":
      return content.characters.length;
    case "locationsVisited":
      return content.locations.length;
    case "objectsDiscovered":
      return objects.length;
    case "hiddenObjectsDiscovered":
      return objects.filter((object) => object.hidden).length;
    case "cardsCollected":
      return content.cards.length;
    case "articlesRead":
      return content.articles.filter((article) => !category || article.category === category).length;
    default:
      return 0;
  }
}

function getMetricValue(
  metric: MissionMetric,
  progress: PlayerProgress,
  content: GameContent,
  today: string,
  category?: ArticleCategory,
): number {
  const daily = getDailyStats(progress, today);
  switch (metric) {
    case "charactersDiscovered":
      return progress.discoveredCharacterIds.length;
    case "locationsVisited":
      return progress.visitedLocationIds.length;
    case "objectsDiscovered":
      return progress.discoveredObjectIds.length;
    case "hiddenObjectsDiscovered": {
      const hiddenIds = new Set(
        content.locations.flatMap((location) => location.objects ?? []).filter((object) => object.hidden).map((object) => object.id),
      );
      return progress.discoveredObjectIds.filter((id) => hiddenIds.has(id)).length;
    }
    case "cardsCollected":
      return Object.values(progress.cardCollection).filter((count) => count > 0).length;
    case "totalPulls":
      return progress.totalPulls;
    case "dailyActiveSeconds":
      return daily.activeSeconds;
    case "dailyConversations":
      return daily.conversations;
    case "dailyPulls":
      return daily.pulls;
    case "articlesRead":
      // Counted against the content list, so removed articles stop counting.
      return content.articles.filter(
        (article) => progress.readArticleIds.includes(article.id) && (!category || article.category === category),
      ).length;
  }
}

/** Current value and target of the mission's requirement, ignoring whether it was claimed. */
function measureRequirement(
  mission: Mission,
  progress: PlayerProgress,
  content: GameContent,
  today: string,
): { current: number; target: number } {
  const { requirement } = mission;
  if (requirement.type === "visitScreen") {
    return { current: progress.visitedScreenIds.includes(requirement.screen) ? 1 : 0, target: 1 };
  }
  const total = requirement.target === "all" ? Math.max(1, getMetricTotal(requirement.metric, content, requirement.articleCategory)) : requirement.target;
  return { current: getMetricValue(requirement.metric, progress, content, today, requirement.articleCategory), target: total };
}

/** Missions complete on their own as the player plays; the player then claims the reward. */
export function getMissionProgress(
  mission: Mission,
  progress: PlayerProgress,
  content: GameContent,
  today: string,
): MissionProgress {
  const { current, target } = measureRequirement(mission, progress, content, today);
  const isClaimed = isRewardClaimed(progress, missionClaimId(mission), getMissionCycle(mission), today);
  if (isClaimed) return { current: Math.min(current, target), target, status: "claimed" };
  return { current: Math.min(current, target), target, status: current >= target ? "claimable" : "in_progress" };
}

/** Pays the reward if the requirement is met and the reward was not claimed in this cycle. */
export function claimMission(
  progress: PlayerProgress,
  mission: Mission,
  content: GameContent,
  today: string,
): PlayerProgress {
  if (getMissionProgress(mission, progress, content, today).status !== "claimable") return progress;
  return claimReward(progress, missionClaimId(mission), getMissionCycle(mission), mission.reward, today);
}

export function countClaimableMissions(
  missions: Mission[],
  progress: PlayerProgress,
  content: GameContent,
  today: string,
): number {
  return missions.filter((mission) => getMissionProgress(mission, progress, content, today).status === "claimable").length;
}
