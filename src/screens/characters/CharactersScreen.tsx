import { useState } from "react";
import { CharacterImage } from "../../components/characters/CharacterImage";
import { Live2DSheetGallery } from "../../components/characters/Live2DSheetGallery";
import { ScreenFrame } from "../../components/menus/ScreenFrame";
import { gameContent } from "../../data";
import { useProgress } from "../../state/ProgressContext";
import { getArchiveEntries, type ArchiveEntry } from "../../systems/characterDiscovery/archive";

function CharacterProfile({ entry }: { entry: ArchiveEntry }) {
  const { character, linesRead } = entry;
  const location = gameContent.locations.find((item) => item.id === character.location);

  return (
    <article className="profile">
      <CharacterImage character={character} className="profile__image" />
      <div className="profile__details">
        <h2 className="profile__name">{character.name}</h2>
        {location && <p className="profile__location">Found in {location.name}</p>}
        <p>{character.description}</p>
        {character.personality && (
          <p>
            <strong>Personality:</strong> {character.personality}
          </p>
        )}
        <h3 className="profile__heading">Dialogue heard</h3>
        {linesRead.length === 0 ? (
          <p className="profile__empty">Nothing yet. Talk to {character.name} on the home screen.</p>
        ) : (
          <ul className="profile__dialogue">
            {linesRead.map((line, index) => (
              <li key={`${index}-${line}`}>{line}</li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

export function CharactersScreen() {
  const { progress } = useProgress();
  const entries = getArchiveEntries(gameContent.characters, progress);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"profiles" | "sheets">("profiles");
  const selectedEntry = entries.find((entry) => entry.character.id === selectedId && entry.isDiscovered);
  const discoveredCount = entries.filter((entry) => entry.isDiscovered).length;

  return (
    <ScreenFrame title="Characters">
      <div className="character-tabs" role="tablist" aria-label="Character archive sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "profiles"}
          className={activeTab === "profiles" ? "character-tabs__tab character-tabs__tab--active" : "character-tabs__tab"}
          onClick={() => setActiveTab("profiles")}
        >
          My encounters
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "sheets"}
          className={activeTab === "sheets" ? "character-tabs__tab character-tabs__tab--active" : "character-tabs__tab"}
          onClick={() => setActiveTab("sheets")}
        >
          Live2D sheets
        </button>
      </div>

      {activeTab === "profiles" ? (
        <div role="tabpanel" aria-label="Discovered character profiles">
          <p className="archive-count">Met {discoveredCount} of {entries.length}</p>
          <div className="archive-layout">
            <ul className="archive-grid">
              {entries.map((entry) => {
                const { character, isDiscovered } = entry;
                const location = gameContent.locations.find((item) => item.id === character.location);
                const isSelected = character.id === selectedEntry?.character.id;
                return (
                  <li key={character.id}>
                    <button
                      type="button"
                      className={`archive-card ${isDiscovered ? "" : "archive-card--unknown"} ${isSelected ? "archive-card--selected" : ""}`}
                      disabled={!isDiscovered}
                      onClick={() => setSelectedId(character.id)}
                    >
                      <CharacterImage character={character} className="archive-card__image" />
                      <span className="archive-card__name">{isDiscovered ? character.name : "???"}</span>
                      {!isDiscovered && location && <span className="archive-card__hint">{location.name}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="archive-detail">
              {selectedEntry ? (
                <CharacterProfile entry={selectedEntry} />
              ) : (
                <p className="placeholder-text">Select a character you have met to read their profile.</p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div role="tabpanel" aria-label="Live2D texture sheet references">
          <Live2DSheetGallery />
        </div>
      )}
    </ScreenFrame>
  );
}
