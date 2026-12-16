import { useCallback, useState } from "react";
import { RewardList } from "../../components/missions/RewardList";
import { Toast } from "../../components/dialogs/Toast";
import { NotificationBadge } from "../../components/hud/NotificationBadge";
import { ScreenFrame } from "../../components/menus/ScreenFrame";
import { gameContent } from "../../data";
import { playSound } from "../../systems/audio/sound";
import { useProgress } from "../../state/ProgressContext";
import { getDateKey } from "../../systems/missions/dailyStats";
import { getMissionProgress } from "../../systems/missions/missions";
import { describeReward } from "../../systems/rewards/rewards";
import type { Mission, MissionCategory } from "../../types";

const CATEGORY_LABELS: Record<MissionCategory, string> = {
  daily: "Daily",
  exploration: "Exploration",
  reading: "Reading",
  character: "Characters",
  special: "Special",
};
const CATEGORY_ORDER = Object.keys(CATEGORY_LABELS) as MissionCategory[];

/** Time-based missions show minutes and seconds, everything else shows plain counts. */
function formatAmount(mission: Mission, amount: number): string {
  const isTimeMission = mission.requirement.type === "metric" && mission.requirement.metric === "dailyActiveSeconds";
  if (!isTimeMission) return String(amount);
  return `${Math.floor(amount / 60)}:${String(amount % 60).padStart(2, "0")}`;
}

export function MissionsScreen() {
  const { progress, claimMission } = useProgress();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const today = getDateKey(new Date());

  const missionsWithProgress = gameContent.missions.map((mission) => ({
    mission,
    state: getMissionProgress(mission, progress, gameContent, today),
  }));
  // Only categories that have missions get a tab, so an empty category never shows up.
  const categories = CATEGORY_ORDER.filter((category) =>
    missionsWithProgress.some((entry) => entry.mission.category === category),
  );
  const [selectedCategory, setSelectedCategory] = useState<MissionCategory | null>(null);
  const activeCategory = selectedCategory && categories.includes(selectedCategory) ? selectedCategory : categories[0];

  const dismissToast = useCallback(() => setToastMessage(null), []);
  const claim = (mission: Mission) => {
    claimMission(mission.id);
    playSound("reward");
    setToastMessage(`${mission.title}: ${describeReward(mission.reward, gameContent).join(", ")}`);
  };

  const visibleMissions = missionsWithProgress.filter((entry) => entry.mission.category === activeCategory);

  return (
    <ScreenFrame title="Missions">
      {categories.length === 0 ? (
        <p className="placeholder-text">There are no missions right now.</p>
      ) : (
        <>
          <div className="tab-bar" role="tablist">
            {categories.map((category) => {
              const hasClaimable = missionsWithProgress.some(
                (entry) => entry.mission.category === category && entry.state.status === "claimable",
              );
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={category === activeCategory}
                  className={`tab-bar__tab ${category === activeCategory ? "tab-bar__tab--active" : ""}`}
                  onClick={() => setSelectedCategory(category)}
                >
                  {CATEGORY_LABELS[category]}
                  <NotificationBadge visible={hasClaimable} />
                </button>
              );
            })}
          </div>
          <ul className="reward-rows">
            {visibleMissions.map(({ mission, state }) => (
              <li key={mission.id} className={`reward-row reward-row--${state.status}`}>
                <div className="reward-row__text">
                  <strong className="reward-row__title">{mission.title}</strong>
                  <span className="reward-row__description">{mission.description}</span>
                  <span className="progress-bar" aria-hidden="true">
                    <span className="progress-bar__fill" style={{ width: `${(state.current / state.target) * 100}%` }} />
                  </span>
                  <span className="reward-row__progress">
                    {formatAmount(mission, state.current)} / {formatAmount(mission, state.target)}
                  </span>
                </div>
                <RewardList reward={mission.reward} />
                <button
                  type="button"
                  className="button button--primary reward-row__button"
                  disabled={state.status !== "claimable"}
                  onClick={() => claim(mission)}
                >
                  {state.status === "claimed" ? "Claimed" : state.status === "claimable" ? "Claim" : "In progress"}
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {toastMessage && <Toast message={toastMessage} onDone={dismissToast} />}
    </ScreenFrame>
  );
}
