import { useEffect, useMemo, useState } from "react";
import { live2DSheets, type Live2DSheet } from "../../data/live2dSheets";
import { assetUrl } from "../../utils/assetPath";

const groups = ["All", "Virtual Singers", "Vivid BAD SQUAD", "Wonderlands×Showtime", "25-ji, Nightcord de."];

function SheetImage({ sheet, alt }: { sheet: Live2DSheet; alt: string }) {
  const [sourceIndex, setSourceIndex] = useState(0);
  const sources = [assetUrl(sheet.localImage), sheet.image];
  if (sourceIndex >= sources.length) {
    return <span className="live2d-sheet-card__missing">Preview unavailable<br /><small>Open source page</small></span>;
  }
  return (
    <img
      src={sources[sourceIndex]}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setSourceIndex((index) => index + 1)}
    />
  );
}

function SheetPreview({ sheet, onSelect }: { sheet: Live2DSheet; onSelect: (sheet: Live2DSheet) => void }) {
  return (
    <article className="live2d-sheet-card">
      <button className="live2d-sheet-card__preview" type="button" onClick={() => onSelect(sheet)} aria-label={`View ${sheet.name} texture sheet`}>
        <SheetImage sheet={sheet} alt={`${sheet.name} ${sheet.outfit} Live2D texture atlas`} />
        <span className="live2d-sheet-card__zoom">＋</span>
      </button>
      <div className="live2d-sheet-card__meta">
        <strong>{sheet.name}</strong>
        <span>{sheet.outfit}</span>
        <a href={sheet.source} target="_blank" rel="noreferrer">Source sheet ↗</a>
      </div>
    </article>
  );
}

export function Live2DSheetGallery() {
  const [activeGroup, setActiveGroup] = useState("All");
  const [selected, setSelected] = useState<Live2DSheet | null>(null);
  const visibleSheets = useMemo(
    () => live2DSheets.filter((sheet) => activeGroup === "All" || sheet.group === activeGroup),
    [activeGroup],
  );
  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selected]);

  return (
    <section className="live2d-gallery" aria-label="Project SEKAI Live2D texture sheets">
      <div className="live2d-gallery__intro">
        <div>
          <p className="live2d-gallery__eyebrow">COMMUNITY ASSET REFERENCE</p>
          <h2>Live2D texture sheets</h2>
          <p>Reference atlases for character parts, hair, outfits and expressions. Select a sheet to inspect it at a larger size.</p>
        </div>
        <a className="live2d-gallery__source" href="https://skowt.cc/games/project-sekai/character-sheets" target="_blank" rel="noreferrer">
          Browse all 177 sheets ↗
        </a>
      </div>

      <div className="live2d-gallery__filters" aria-label="Filter character sheets">
        {groups.map((group) => (
          <button
            key={group}
            type="button"
            className={activeGroup === group ? "live2d-filter live2d-filter--active" : "live2d-filter"}
            aria-pressed={activeGroup === group}
            onClick={() => setActiveGroup(group)}
          >
            {group}
          </button>
        ))}
      </div>

      <p className="live2d-gallery__count">Showing {visibleSheets.length} of {live2DSheets.length} selected reference sheets · previews hosted by skowt.cc</p>
      <div className="live2d-gallery__grid">
        {visibleSheets.map((sheet) => <SheetPreview key={sheet.id} sheet={sheet} onSelect={setSelected} />)}
      </div>

      <p className="live2d-gallery__note">
        These are texture atlases, not complete animated characters. A working Live2D character also needs its model definition, rig/deformation data, motion files and compatible runtime. Previews are credited to skowt.cc / dromzeh; the underlying game artwork belongs to SEGA / Colorful Palette / Crypton. The portfolio uses these sheets as visual references rather than pretending they are ready-to-play sprites.
      </p>

      {selected && (
        <div className="live2d-viewer" role="dialog" aria-modal="true" aria-label={`${selected.name} texture sheet`} onClick={() => setSelected(null)}>
          <div className="live2d-viewer__panel" onClick={(event) => event.stopPropagation()}>
            <div className="live2d-viewer__header">
              <div><strong>{selected.name}</strong><span>{selected.outfit}</span></div>
              <button type="button" onClick={() => setSelected(null)} aria-label="Close texture sheet">✕</button>
            </div>
            <SheetImage key={selected.id} sheet={selected} alt={`${selected.name} Live2D texture atlas`} />
            <a href={selected.source} target="_blank" rel="noreferrer">Open original source page ↗</a>
          </div>
        </div>
      )}
    </section>
  );
}
