import { useState } from "react";
import { CardTile, RarityStars } from "../../components/gacha/CardTile";
import { gameContent } from "../../data";
import { TEN_PULL_COUNT, getDisplayedRates, type PullCount } from "../../systems/gacha/gacha";
import type { Card, GachaBanner } from "../../types";
import { assetUrl } from "../../utils/assetPath";

const cardsById = new Map<string, Card>(gameContent.cards.map((card) => [card.id, card]));

function BannerArt({ banner }: { banner: GachaBanner }) {
  const [hasImageError, setHasImageError] = useState(false);
  if (!banner.image || hasImageError) {
    return <div className="banner-art banner-art--fallback">{banner.name}</div>;
  }
  return <img className="banner-art" src={assetUrl(banner.image)} alt={banner.name} onError={() => setHasImageError(true)} />;
}

interface BannerViewProps {
  banner: GachaBanner;
  onRequestPull: (count: PullCount) => void;
}

/** One banner: artwork, featured cards, the published drop rates and the pull buttons. */
export function BannerView({ banner, onRequestPull }: BannerViewProps) {
  const rates = getDisplayedRates(banner, cardsById);
  const featuredCards = (banner.featuredCardIds ?? []).flatMap((id) => cardsById.get(id) ?? []);

  return (
    <div className="banner-view">
      <div className="banner-view__main">
        <BannerArt banner={banner} />
        <p className="banner-view__description">{banner.description}</p>
        {featuredCards.length > 0 && (
          <>
            <h3 className="banner-view__heading">Featured</h3>
            <ul className="banner-view__featured">
              {featuredCards.map((card) => (
                <li key={card.id}>
                  <CardTile card={card} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      <aside className="banner-view__side">
        <h3 className="banner-view__heading">Drop rates</h3>
        <table className="rates-table">
          <tbody>
            {rates.map(({ rarity, percent }) => (
              <tr key={rarity}>
                <th scope="row">
                  <RarityStars rarity={rarity} />
                </th>
                <td>{percent}%</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="banner-view__note">
          Every ten-pull includes a card of {banner.tenPullGuaranteeRarity ?? 2} stars or higher.
        </p>
        <div className="banner-view__buttons">
          <button type="button" className="button button--primary" onClick={() => onRequestPull(1)}>
            Pull x1 <span className="banner-view__cost">{`${banner.singlePullCost} crystals`}</span>
          </button>
          <button type="button" className="button button--primary" onClick={() => onRequestPull(TEN_PULL_COUNT)}>
            {`Pull x${TEN_PULL_COUNT}`} <span className="banner-view__cost">{`${banner.tenPullCost} crystals`}</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
