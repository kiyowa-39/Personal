import { useRef, useState, type ChangeEvent } from "react";
import { ScreenFrame } from "../../components/menus/ScreenFrame";
import { useProgress } from "../../state/ProgressContext";
import { parseSave } from "../../systems/save/saveStorage";

function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function SaveDataScreen() {
  const { progress, replaceProgress } = useProgress();
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string>("");
  const [error, setError] = useState(false);

  const exportSave = () => {
    downloadText("sekai-portfolio-save.json", JSON.stringify(progress, null, 2));
    setError(false);
    setMessage("Save data exported. Keep this file somewhere safe.");
  };

  const importSave = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const parsed = parseSave(await file.text());
      if (parsed.status !== "ok") {
        setError(true);
        setMessage("This file is not a valid save from this portfolio. Your current progress was not changed.");
        return;
      }
      if (!window.confirm("Importing this file will replace the progress in this browser. Continue?")) return;
      replaceProgress(parsed.progress);
      setError(false);
      setMessage("Save data imported successfully.");
    } catch {
      setError(true);
      setMessage("The selected file could not be read. Your current progress was not changed.");
    } finally {
      // Allow selecting the same file again after a failed import.
      input.value = "";
    }
  };

  return (
    <ScreenFrame title="Save Data">
      <div className="save-data-panel">
        <p>Back up your progress or restore it on another browser. Importing a save replaces the progress currently stored in this browser.</p>
        <div className="save-data-actions">
          <button type="button" className="button button--primary" onClick={exportSave}>Export save file</button>
          <button type="button" className="button" onClick={() => inputRef.current?.click()}>Import save file</button>
          <input ref={inputRef} className="visually-hidden" type="file" accept="application/json,.json" onChange={importSave} aria-label="Choose a save file" />
        </div>
        <p className="save-data-note">Your save stays in this browser unless you export it. Imported files are validated and migrated before they replace your current progress.</p>
        {message && <p className={error ? "save-data-message save-data-message--error" : "save-data-message"} role="status">{message}</p>}
      </div>
    </ScreenFrame>
  );
}
