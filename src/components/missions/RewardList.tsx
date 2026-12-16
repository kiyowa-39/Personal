import { gameContent } from "../../data";
import { describeReward } from "../../systems/rewards/rewards";
import type { Reward } from "../../types";

export function RewardList({ reward }: { reward: Reward }) {
  return (
    <ul className="reward-list">
      {describeReward(reward, gameContent).map((label) => (
        <li key={label} className="reward-list__item">
          {label}
        </li>
      ))}
    </ul>
  );
}
