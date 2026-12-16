/** A player who has not touched the page for this long is treated as away. */
export const IDLE_LIMIT_MS = 60_000;

interface ActivityState {
  isTabVisible: boolean;
  msSinceLastInput: number;
}

/** Time only counts while the tab is visible and the player has recently used mouse, touch or keyboard. */
export function isActivelyPlaying({ isTabVisible, msSinceLastInput }: ActivityState): boolean {
  return isTabVisible && msSinceLastInput < IDLE_LIMIT_MS;
}
