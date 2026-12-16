import { useState } from "react";
import { MarkdownDocument } from "../../components/content/MarkdownDocument";
import { ScreenFrame } from "../../components/menus/ScreenFrame";
import { gameContent } from "../../data";
import { useNavigation } from "../../state/NavigationContext";
import { useProgress } from "../../state/ProgressContext";
import { getArchiveEntries } from "../../systems/characterDiscovery/archive";
import type { StorySection } from "../../types";

type StoryTab = StorySection | "characters";

const TABS: { id: StoryTab; label: string }[] = [
  { id: "personal", label: "Personal Story" },
  { id: "characters", label: "Characters" },
  { id: "documents", label: "Documents" },
];

function DocumentList({ section }: { section: StorySection }) {
  const entries = gameContent.stories.filter((story) => story.section === section);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = entries.find((story) => story.id === selectedId) ?? entries[0];

  if (!selected) return <p className="placeholder-text">Nothing has been written here yet.</p>;

  return (
    <div className="story-layout">
      <ul className="story-list">
        {entries.map((story) => (
          <li key={story.id}>
            <button
              type="button"
              className={`story-list__item ${story.id === selected.id ? "story-list__item--selected" : ""}`}
              onClick={() => setSelectedId(story.id)}
            >
              <strong>{story.title}</strong>
              <small>{story.summary}</small>
            </button>
          </li>
        ))}
      </ul>
      <MarkdownDocument
        key={selected.id}
        folder="stories"
        file={selected.file}
        header={<h2 className="document__title">{selected.title}</h2>}
      />
    </div>
  );
}

/** Profiles of the characters the visitor has met; the rest stay secret. */
function CharacterNotes() {
  const { open } = useNavigation();
  const { progress } = useProgress();
  const entries = getArchiveEntries(gameContent.characters, progress);

  return (
    <div className="story-characters">
      <ul className="project-grid">
        {entries.map(({ character, isDiscovered }) => (
          <li key={character.id} className="project-card">
            <h2 className="project-card__title">{isDiscovered ? character.name : "???"}</h2>
            <p className="project-card__description">
              {isDiscovered ? character.description : "Meet this character to read about them."}
            </p>
            {isDiscovered && character.personality && <p className="project-card__note">{character.personality}</p>}
          </li>
        ))}
      </ul>
      <button type="button" className="button button--primary" onClick={() => open("characters")}>
        Open the character archive
      </button>
    </div>
  );
}

export function StoryScreen({ initialTab = "personal" }: { initialTab?: StoryTab }) {
  const [tab, setTab] = useState<StoryTab>(initialTab);

  return (
    <ScreenFrame title="Story">
      <div className="tab-bar" role="tablist">
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`tab-bar__tab ${tab === id ? "tab-bar__tab--active" : ""}`}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "characters" ? <CharacterNotes /> : <DocumentList key={tab} section={tab} />}
    </ScreenFrame>
  );
}
