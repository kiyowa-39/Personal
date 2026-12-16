import type { DailyStats, PlayerProgress } from "../../types";

export type DailyStatName = "activeSeconds" | "conversations" | "pulls";

/** Local calendar day as "YYYY-MM-DD". Daily missions and gifts reset when this value changes. */
export function getDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function createEmptyDailyStats(dateKey: string): DailyStats {
  return { dateKey, activeSeconds: 0, conversations: 0, pulls: 0 };
}

/** The counters for today. Counters saved on an earlier day read as zero. */
export function getDailyStats(progress: PlayerProgress, today: string): DailyStats {
  return progress.daily.dateKey === today ? progress.daily : createEmptyDailyStats(today);
}

export function addDailyStat(
  progress: PlayerProgress,
  stat: DailyStatName,
  amount: number,
  today: string,
): PlayerProgress {
  if (!Number.isInteger(amount) || amount <= 0) return progress;
  const current = getDailyStats(progress, today);
  return { ...progress, daily: { ...current, [stat]: current[stat] + amount } };
}
