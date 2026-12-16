import { useMemo, useState } from "react";
import { CardTile } from "../../components/gacha/CardTile";
import { CardDetailDialog } from "../../components/gacha/CardDetailDialog";
import { gameContent } from "../../data";
import { useProgress } from "../../state/ProgressContext";

type OwnershipFilter = "all" | "owned" | "missing";
type RarityFilter = "all" | "1" | "2" | "3" | "4";
type SortOrder = "rarity" | "name" | "newest";

/** Searchable member archive with ownership, rarity and sort filters. */
export function CollectionView() {
  const { cardCollection } = useProgress().progress;
  const [query, setQuery] = useState("");
  const [ownership, setOwnership] = useState<OwnershipFilter>("all");
  const [rarity, setRarity] = useState<RarityFilter>("all");
  const [sort, setSort] = useState<SortOrder>("rarity");
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  const cards = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return [...gameContent.cards]
      .filter((card) => {
        const copies = cardCollection[card.id] ?? 0;
        if (ownership === "owned" && copies === 0) return false;
        if (ownership === "missing" && copies > 0) return false;
        if (rarity !== "all" && card.rarity !== Number(rarity)) return false;
        return !normalizedQuery || card.name.toLocaleLowerCase().includes(normalizedQuery);
      })
      .sort((a, b) => {
        if (sort === "name") return a.name.localeCompare(b.name);
        if (sort === "newest") {
          const copyDifference = (cardCollection[b.id] ?? 0) - (cardCollection[a.id] ?? 0);
          return copyDifference || b.rarity - a.rarity || a.name.localeCompare(b.name);
        }
        return b.rarity - a.rarity || a.name.localeCompare(b.name);
      });
  }, [cardCollection, ownership, query, rarity, sort]);

  const allCards = gameContent.cards;
  const ownedCount = allCards.filter((card) => (cardCollection[card.id] ?? 0) > 0).length;
  const totalCopies = allCards.reduce((total, card) => total + (cardCollection[card.id] ?? 0), 0);

  return (
    <section className="collection" aria-label="Member collection">
      <div className="collection__summary">
        <div>
          <p className="archive-count">Collected {ownedCount} of {allCards.length} cards</p>
          <p className="collection__copies">{totalCopies} total cards obtained</p>
        </div>
        <div
          className="collection__completion"
          role="progressbar"
          aria-label="Collection completion"
          aria-valuemin={0}
          aria-valuemax={allCards.length}
          aria-valuenow={ownedCount}
        >
          <span style={{ width: `${(ownedCount / Math.max(allCards.length, 1)) * 100}%` }} />
        </div>
      </div>

      <div className="collection__controls">
        <label className="collection__search">
          <span>Search members</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search card name…"
          />
        </label>
        <label className="collection__sort">
          <span>Sort</span>
          <select value={sort} onChange={(event) => setSort(event.target.value as SortOrder)}>
            <option value="rarity">Rarity</option>
            <option value="name">Name</option>
            <option value="newest">Most copies</option>
          </select>
        </label>
      </div>

      <div className="collection__filters" aria-label="Collection filters">
        <div className="collection__filter-group" role="group" aria-label="Ownership">
          {(["all", "owned", "missing"] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={`collection__filter ${ownership === value ? "collection__filter--active" : ""}`}
              aria-pressed={ownership === value}
              onClick={() => setOwnership(value)}
            >
              {value === "all" ? "All" : value === "owned" ? "Obtained" : "Not obtained"}
            </button>
          ))}
        </div>
        <div className="collection__filter-group" role="group" aria-label="Rarity">
          {(["all", "4", "3", "2", "1"] as const).map((value) => (
            <button
              key={value}
              type="button"
              className={`collection__filter ${rarity === value ? "collection__filter--active" : ""}`}
              aria-pressed={rarity === value}
              onClick={() => setRarity(value)}
            >
              {value === "all" ? "All ★" : `${value} ★`}
            </button>
          ))}
        </div>
      </div>

      <p className="collection__result-count" aria-live="polite">Showing {cards.length} members</p>
      {cards.length > 0 ? (
        <ul className="collection__grid">
          {cards.map((card) => {
            const copies = cardCollection[card.id] ?? 0;
            return (
              <li key={card.id}>
                <button
                  type="button"
                  className="collection__card-button"
                  aria-label={`View ${card.name}, ${card.rarity} stars, ${copies} copies`}
                  onClick={() => setSelectedCardId(card.id)}
                >
                  <CardTile card={card} copies={copies} isHidden={copies === 0} />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="collection__empty">No members match these filters.</p>
      )}
      {selectedCardId && (() => {
        const selectedCard = allCards.find((card) => card.id === selectedCardId);
        if (!selectedCard) return null;
        const characterName = gameContent.characters.find((character) => character.id === selectedCard.characterId)?.name;
        return (
          <CardDetailDialog
            card={selectedCard}
            copies={cardCollection[selectedCard.id] ?? 0}
            characterName={characterName}
            onClose={() => setSelectedCardId(null)}
          />
        );
      })()}
    </section>
  );
}
