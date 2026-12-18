import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent as ReactMouseEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";

interface WorldViewProps {
  /** Horizontal point of interest, as a percentage of the wider scene. */
  focusX: number;
  /** The view recentres when this changes. */
  locationId: string | null;
  children: ReactNode;
}

interface DragState {
  pointerId: number;
  startX: number;
  startScrollLeft: number;
  moved: boolean;
}

const DRAG_THRESHOLD_PX = 6;

/**
 * Holds the background, objects and NPCs inside a scene that is wider than the stage.
 * Visitors pan around by dragging with a mouse, pen or finger, scrolling the wheel/trackpad,
 * or using the arrow keys when the world has focus.
 */
export function WorldView({ focusX, locationId, children }: WorldViewProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const latestFocusX = useRef(focusX);
  latestFocusX.current = focusX;
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const [dragging, setDragging] = useState(false);

  const centerOnFocus = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollLeft = (scroller.scrollWidth * latestFocusX.current) / 100 - scroller.clientWidth / 2;
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(centerOnFocus);
    return () => window.cancelAnimationFrame(frame);
  }, [locationId, centerOnFocus]);

  useEffect(() => {
    const handleResize = () => centerOnFocus();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [centerOnFocus]);

  // Trackpad and mouse-wheel scrolling pans the world horizontally.
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (delta === 0) return;
      if (scroller.scrollWidth <= scroller.clientWidth) return;
      event.preventDefault();
      scroller.scrollLeft += delta;
    };
    scroller.addEventListener("wheel", handleWheel, { passive: false });
    return () => scroller.removeEventListener("wheel", handleWheel);
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const scroller = scrollerRef.current;
    if (!scroller || scroller.scrollWidth <= scroller.clientWidth) return;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startScrollLeft: scroller.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    const scroller = scrollerRef.current;
    if (!drag || !scroller || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    if (!drag.moved && Math.abs(dx) < DRAG_THRESHOLD_PX) return;
    if (!drag.moved) {
      drag.moved = true;
      setDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // Pointer capture is best-effort; dragging still works without it.
      }
    }
    scroller.scrollLeft = drag.startScrollLeft - dx;
  };

  const endDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    if (drag.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 0);
      try {
        event.currentTarget.releasePointerCapture(event.pointerId);
      } catch {
        // Already released.
      }
    }
    setDragging(false);
  };

  const handleClickCapture = (event: ReactMouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) return;
    suppressClickRef.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const step = Math.max(120, scroller.clientWidth * 0.28);
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      scroller.scrollLeft -= step;
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      scroller.scrollLeft += step;
    }
  };

  return (
    <div
      className={`world ${dragging ? "world--dragging" : ""}`}
      ref={scrollerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={handleClickCapture}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="region"
      aria-label="Interactive world. Drag, scroll, or use the arrow keys to look around."
    >
      <div className="world__scene">{children}</div>
    </div>
  );
}
