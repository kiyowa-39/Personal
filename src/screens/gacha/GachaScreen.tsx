import { useRef, useState } from "react";
import { ConfirmDialog } from "../../components/dialogs/ConfirmDialog";
import { CrystalBalance } from "../../components/hud/CrystalBalance";
import { ScreenFrame } from "../../components/menus/ScreenFrame";
import { gameContent } from "../../data";
import { useProgress } from "../../state/ProgressContext";
import { PULL_FAILURE_MESSAGES, getPullCost, type PullCount, type PullResult } from "../../systems/gacha/gacha";
import { BannerView } from "./BannerView";
import { CollectionView } from "./CollectionView";
import { PullResults } from "./PullResults";

type GachaTab = "banners" | "collection";

export function GachaScreen({ initialTab = "banners" }: { initialTab?: GachaTab }) {
  const { progress, pullGacha } = useProgress();
  const activeBanners = gameContent.banners.filter((banner) => banner.active);

  const [tab, setTab] = useState<GachaTab>(initialTab);
  const [selectedBannerId, setSelectedBannerId] = useState<string | null>(null);
  const [pendingPullCount, setPendingPullCount] = useState<PullCount | null>(null);
  const [results, setResults] = useState<PullResult[] | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Guards against a second confirm event firing before React removes the dialog, so one
  // request can never spend crystals twice.
  const pullInFlight = useRef(false);

  const banner = activeBanners.find((item) => item.id === selectedBannerId) ?? activeBanners[0];
  const pendingCost = banner && pendingPullCount ? getPullCost(banner, pendingPullCount) : 0;

  const requestPull = (count: PullCount) => {
    if (!banner) return;
    const missingCrystals = getPullCost(banner, count) - progress.crystals;
    if (missingCrystals > 0) {
      setErrorMessage(`${PULL_FAILURE_MESSAGES.insufficient_crystals} You need ${missingCrystals} more.`);
      return;
    }
    setErrorMessage(null);
    pullInFlight.current = false;
    setPendingPullCount(count);
  };

  const confirmPull = () => {
    if (pullInFlight.current || !banner || !pendingPullCount) return;
    pullInFlight.current = true;
    const outcome = pullGacha(banner.id, pendingPullCount);
    setPendingPullCount(null);
    if (outcome.ok) setResults(outcome.results);
    else setErrorMessage(PULL_FAILURE_MESSAGES[outcome.reason]);
  };

  return (
    <ScreenFrame title="Gacha">
      <div className="gacha-toolbar">
        <div className="tab-bar" role="tablist">
          {(["banners", "collection"] as const).map((tabId) => (
            <button
              key={tabId}
              type="button"
              role="tab"
              aria-selected={tab === tabId}
              className={`tab-bar__tab ${tab === tabId ? "tab-bar__tab--active" : ""}`}
              onClick={() => setTab(tabId)}
            >
              {tabId === "banners" ? "Banners" : "Collection"}
            </button>
          ))}
        </div>
        <CrystalBalance inline />
      </div>

      {tab === "collection" && <CollectionView />}

      {tab === "banners" && !banner && <p className="placeholder-text">There are no banners right now.</p>}

      {tab === "banners" && banner && (
        <>
          {activeBanners.length > 1 && (
            <div className="tab-bar tab-bar--small" role="tablist" aria-label="Banners">
              {activeBanners.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={item.id === banner.id}
                  className={`tab-bar__tab ${item.id === banner.id ? "tab-bar__tab--active" : ""}`}
                  onClick={() => {
                    setSelectedBannerId(item.id);
                    setErrorMessage(null);
                  }}
                >
                  {item.name}
                </button>
              ))}
            </div>
          )}
          <BannerView banner={banner} onRequestPull={requestPull} />
          {errorMessage && (
            <p className="gacha-error" role="alert">
              {errorMessage}
            </p>
          )}
        </>
      )}

      {pendingPullCount && banner && (
        <ConfirmDialog
          title="Confirm pull"
          message={`Spend ${pendingCost} crystals on ${pendingPullCount === 1 ? "1 pull" : `${pendingPullCount} pulls`} from ${banner.name}? You have ${progress.crystals}.`}
          confirmLabel="Pull"
          confirmTone="primary"
          onConfirm={confirmPull}
          onCancel={() => setPendingPullCount(null)}
        />
      )}
      {results && (
        <PullResults results={results} reducedMotion={progress.settings.reducedMotion} onClose={() => setResults(null)} />
      )}
    </ScreenFrame>
  );
}
