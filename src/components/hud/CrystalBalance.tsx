import { useProgress } from "../../state/ProgressContext";
import { assetUrl } from "../../utils/assetPath";

/** The player's crystal balance. On the home screen it sits in the top centre; inline it can go inside any panel. */
export function CrystalBalance({ inline = false }: { inline?: boolean }) {
  const { crystals } = useProgress().progress;

  return (
    <div className={`currency-pill ${inline ? "currency-pill--inline" : ""}`} aria-label={`${crystals} crystals`}>
      <img className="currency-pill__icon" src={assetUrl("assets/ui/crystal.png")} alt="" draggable={false} />
      <span className="currency-pill__value">{crystals.toLocaleString()}</span>
    </div>
  );
}
