import { useEffect, useRef, useState } from "react";
import type { ContentFolder } from "../../systems/content/markdownFiles";
import { loadMarkdown } from "../../systems/content/markdownFiles";
import { LoadingIndicator } from "../status/LoadingIndicator";
import { MarkdownContent } from "./MarkdownContent";

/** How close to the bottom (in pixels) counts as having read to the end. */
const END_MARGIN_PX = 24;

type LoadState = { status: "loading" } | { status: "ready"; text: string } | { status: "failed" };

interface MarkdownDocumentProps {
  folder: ContentFolder;
  file: string;
  /** Shown above the text, inside the same scrolling area. */
  header?: React.ReactNode;
  /** Called once the reader reaches the end (immediately if the text fits without scrolling). */
  onReadToEnd?: () => void;
}

/** A scrollable Markdown file that is downloaded only when it is opened. */
export function MarkdownDocument({ folder, file, header, onReadToEnd }: MarkdownDocumentProps) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    setState({ status: "loading" });
    loadMarkdown(folder, file).then(
      (text) => !cancelled && setState({ status: "ready", text }),
      () => !cancelled && setState({ status: "failed" }),
    );
    return () => {
      cancelled = true;
    };
  }, [folder, file, attempt]);

  const checkEnd = () => {
    const element = scrollRef.current;
    if (!element || state.status !== "ready") return;
    if (element.scrollTop + element.clientHeight >= element.scrollHeight - END_MARGIN_PX) onReadToEnd?.();
  };

  useEffect(checkEnd, [state]);

  return (
    <div className="document" ref={scrollRef} onScroll={checkEnd} tabIndex={0}>
      <div className="document__page">
        {header}
        {state.status === "loading" && <LoadingIndicator />}
        {state.status === "ready" && <MarkdownContent text={state.text} />}
        {state.status === "failed" && (
          <p className="document__error" role="alert">
            This page could not be loaded.{" "}
            <button type="button" className="button" onClick={() => setAttempt(attempt + 1)}>
              Try again
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
