import { useEffect, useRef, type ReactNode } from "react";

interface WorldViewProps {
  /** Horizontal point of interest, as a percentage of the scene width. */
  focusX: number;
  /** The view recentres when this changes. */
  locationId: string | null;
  children: ReactNode;
}

/**
 * Holds the background, objects and NPCs. On landscape screens it simply fills the stage.
 * On portrait screens the scene keeps its 16:9 composition and can be swiped sideways.
 */
export function WorldView({ focusX, locationId, children }: WorldViewProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const latestFocusX = useRef(focusX);
  latestFocusX.current = focusX;

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollLeft = (scroller.scrollWidth * latestFocusX.current) / 100 - scroller.clientWidth / 2;
  }, [locationId]);

  return (
    <div className="world" ref={scrollerRef}>
      <div className="world__scene">{children}</div>
    </div>
  );
}
