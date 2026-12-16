import { useCallback, useState } from "react";
import { Toast } from "../../components/dialogs/Toast";
import { ScreenFrame } from "../../components/menus/ScreenFrame";
import { RewardList } from "../../components/missions/RewardList";
import { gameContent } from "../../data";
import { playSound } from "../../systems/audio/sound";
import { useProgress } from "../../state/ProgressContext";
import { getDateKey } from "../../systems/missions/dailyStats";
import { isGiftClaimed } from "../../systems/rewards/gifts";
import { describeReward } from "../../systems/rewards/rewards";
import type { Gift } from "../../types";

export function GiftsScreen() {
  const { progress, claimGift } = useProgress();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const today = getDateKey(new Date());

  const dismissToast = useCallback(() => setToastMessage(null), []);
  const claim = (gift: Gift) => {
    claimGift(gift.id);
    playSound("reward");
    setToastMessage(`${gift.title}: ${describeReward(gift.reward, gameContent).join(", ")}`);
  };

  return (
    <ScreenFrame title="Gifts">
      {gameContent.gifts.length === 0 ? (
        <p className="placeholder-text">There are no gifts right now.</p>
      ) : (
        <ul className="reward-rows">
          {gameContent.gifts.map((gift) => {
            const isClaimed = isGiftClaimed(gift, progress, today);
            return (
              <li key={gift.id} className={`reward-row ${isClaimed ? "reward-row--claimed" : "reward-row--claimable"}`}>
                <div className="reward-row__text">
                  <strong className="reward-row__title">{gift.title}</strong>
                  <span className="reward-row__description">{gift.description}</span>
                </div>
                <RewardList reward={gift.reward} />
                <button
                  type="button"
                  className="button button--primary reward-row__button"
                  disabled={isClaimed}
                  onClick={() => claim(gift)}
                >
                  {isClaimed ? (gift.cycle === "daily" ? "Back tomorrow" : "Claimed") : "Claim"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {toastMessage && <Toast message={toastMessage} onDone={dismissToast} />}
    </ScreenFrame>
  );
}
