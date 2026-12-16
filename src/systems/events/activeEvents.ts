import type { GameEvent } from "../../types";

/** Events that are switched on and inside their optional start/end dates. */
export function getActiveEvents(events: GameEvent[], now: Date): GameEvent[] {
  return events.filter((event) => {
    if (!event.active) return false;
    if (event.startDate && now < new Date(event.startDate)) return false;
    if (event.endDate && now > new Date(event.endDate)) return false;
    return true;
  });
}
