/**
 * Remembers which dialogue sets, pair conversations and chatter lines have already been shown
 * today, so a visitor never sees the same line twice on the same local calendar day.
 * This is only presentation history for the visitor's browser; all actual content lives in the
 * repository (src/content) and cannot be changed from the site.
 */
const HISTORY_KEY = "sekai-dialogue-history-v1";

interface DailyHistory {
  dateKey: string;
  dialogue: Record<string, number[]>;
  conversations: string[];
  chatter: Record<string, string[]>;
}

function emptyHistory(dateKey: string): DailyHistory {
  return { dateKey, dialogue: {}, conversations: [], chatter: {} };
}

function getStorage(): Storage | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

function readHistory(dateKey: string): DailyHistory {
  const storage = getStorage();
  if (!storage) return emptyHistory(dateKey);
  try {
    const raw = storage.getItem(HISTORY_KEY);
    if (!raw) return emptyHistory(dateKey);
    const parsed = JSON.parse(raw) as Partial<DailyHistory> | null;
    if (!parsed || parsed.dateKey !== dateKey) return emptyHistory(dateKey);
    return {
      dateKey,
      dialogue: parsed.dialogue && typeof parsed.dialogue === "object" ? parsed.dialogue : {},
      conversations: Array.isArray(parsed.conversations) ? parsed.conversations : [],
      chatter: parsed.chatter && typeof parsed.chatter === "object" ? parsed.chatter : {},
    };
  } catch {
    return emptyHistory(dateKey);
  }
}

function writeHistory(history: DailyHistory) {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch {
    // Storage may be full or blocked; history is optional and the picker still works without it.
  }
}

export function getSeenDialogueIndices(characterId: string, dateKey: string): number[] {
  const list = readHistory(dateKey).dialogue[characterId];
  return Array.isArray(list) ? list.filter((item) => Number.isInteger(item) && item >= 0) : [];
}

export function markDialogueSeen(characterId: string, dateKey: string, index: number) {
  if (!Number.isInteger(index) || index < 0) return;
  const history = readHistory(dateKey);
  const current = history.dialogue[characterId] ?? [];
  if (current.includes(index)) return;
  history.dialogue[characterId] = [...current, index];
  writeHistory(history);
}

export function getSeenConversationIds(dateKey: string): string[] {
  return readHistory(dateKey).conversations;
}

export function markConversationSeen(id: string, dateKey: string) {
  const history = readHistory(dateKey);
  if (history.conversations.includes(id)) return;
  history.conversations = [...history.conversations, id];
  writeHistory(history);
}

export function getSeenChatter(characterId: string, dateKey: string): string[] {
  const list = readHistory(dateKey).chatter[characterId];
  return Array.isArray(list) ? list.filter((item): item is string => typeof item === "string") : [];
}

export function markChatterSeen(characterId: string, dateKey: string, text: string) {
  const history = readHistory(dateKey);
  const current = history.chatter[characterId] ?? [];
  if (current.includes(text)) return;
  history.chatter[characterId] = [...current, text];
  writeHistory(history);
}
