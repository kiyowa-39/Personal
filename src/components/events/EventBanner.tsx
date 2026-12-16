import { useEffect, useState } from "react";
import { useNavigation } from "../../state/NavigationContext";
import type { GameEvent } from "../../types";
import { assetUrl } from "../../utils/assetPath";

const EVENT_CYCLE_INTERVAL_MS = 6500;

/** Rotating home event carousel. It pauses while hovered or keyboard-focused. */
export function EventBanner({ events, reducedMotion = false }: { events: GameEvent[]; reducedMotion?: boolean }) {
  const { open, openArticle } = useNavigation();
  const [eventIndex, setEventIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isPaused = isHovered || isFocused;

  useEffect(() => {
    setEventIndex((current) => Math.min(current, Math.max(events.length - 1, 0)));
  }, [events.length]);

  useEffect(() => {
    if (events.length < 2 || reducedMotion || isPaused) return;
    const timer = window.setInterval(
      () => setEventIndex((current) => (current + 1) % events.length),
      EVENT_CYCLE_INTERVAL_MS,
    );
    return () => window.clearInterval(timer);
  }, [events.length, isPaused, reducedMotion]);

  const event = events[eventIndex];
  if (!event) return null;

  const showEvent = (index: number) => setEventIndex((index + events.length) % events.length);
  const openEvent = () => (event.articleId ? openArticle(event.articleId) : open(event.destination));

  return (
    <section
      className="event-banner"
      aria-label="Featured events"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocused(true)}
      onBlurCapture={(focusEvent) => {
        if (!focusEvent.currentTarget.contains(focusEvent.relatedTarget as Node | null)) setIsFocused(false);
      }}
    >
      <button
        type="button"
        key={event.id}
        className="event-banner__card"
        onClick={openEvent}
        style={event.image ? { backgroundImage: `url("${assetUrl(event.image)}")` } : undefined}
        aria-label={`${event.title}. ${event.description}. Open event`}
      >
        <span className="event-banner__label">EVENT</span>
        <span className="event-banner__title">{event.title}</span>
        <span className="event-banner__description">{event.description}</span>
        <span className="event-banner__open" aria-hidden="true">DETAILS ↗</span>
      </button>
      {events.length > 1 && (
        <div className="event-banner__controls" aria-label="Choose featured event">
          <button type="button" className="event-banner__arrow" aria-label="Previous event" onClick={() => showEvent(eventIndex - 1)}>‹</button>
          <div className="event-banner__dots">
            {events.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Show event ${index + 1}: ${item.title}`}
                aria-current={index === eventIndex ? "true" : undefined}
                className={`event-banner__dot ${index === eventIndex ? "event-banner__dot--active" : ""}`}
                onClick={() => showEvent(index)}
              />
            ))}
          </div>
          <button type="button" className="event-banner__arrow" aria-label="Next event" onClick={() => showEvent(eventIndex + 1)}>›</button>
        </div>
      )}
    </section>
  );
}
