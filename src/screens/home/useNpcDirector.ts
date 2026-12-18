import { useCallback, useEffect, useRef, useState } from "react";
import type { Character, Conversation } from "../../types";
import {
  arrangeConversationPair,
  buildInitialActors,
  chooseWanderTarget,
  makeInitialActor,
  moveDurationMs,
  pickRandom,
  type NpcActors,
  type NpcActorState,
} from "../../systems/npc/npcMotion";
import {
  getSeenChatter,
  getSeenConversationIds,
  markChatterSeen,
  markConversationSeen,
} from "../../systems/dialogue/dialogueHistory";
import { getDateKey } from "../../systems/missions/dailyStats";

const DEFAULT_CHATTER = ["...", "What a nice day.", "Hmm...", "La la la~"];

const FIRST_CONVERSATION_MIN_MS = 7_000;
const FIRST_CONVERSATION_MAX_MS = 12_000;
const CONVERSATION_MIN_MS = 20_000;
const CONVERSATION_MAX_MS = 34_000;

interface UseNpcDirectorOptions {
  /** Eligible characters for the current location/background. */
  characters: Character[];
  conversations: Conversation[];
  locationId: string | null;
  reducedMotion: boolean;
  /** True while another full screen covers the home scene. */
  paused: boolean;
}

export interface NpcView {
  character: Character;
  actor: NpcActorState;
}

const randomBetween = (min: number, max: number) => min + Math.random() * (max - min);

/**
 * Keeps every character of the current location on screen: they stroll around their own patch of
 * the wide stage, chat in pairs, and show little speech bubbles. Nobody is swapped out or
 * re-entered, so characters never pop out of existence while the visitor is exploring.
 * Dialogue, conversation and chatter picks avoid repeating on the same calendar day.
 */
export function useNpcDirector({
  characters,
  conversations,
  locationId,
  reducedMotion,
  paused,
}: UseNpcDirectorOptions): NpcView[] {
  const rosterKey = `${locationId ?? ""}:${characters.map((character) => character.id).join(",")}`;
  const [actors, setActors] = useState<NpcActors>(() => buildInitialActors(characters));
  const actorsRef = useRef<NpcActors>(actors);
  const charactersRef = useRef(characters);
  const conversationsRef = useRef(conversations);
  const pausedRef = useRef(paused);
  const reducedMotionRef = useRef(reducedMotion);
  charactersRef.current = characters;
  conversationsRef.current = conversations;
  pausedRef.current = paused;
  reducedMotionRef.current = reducedMotion;

  const commit = useCallback((update: (previous: NpcActors) => NpcActors) => {
    const next = update(actorsRef.current);
    if (next === actorsRef.current) return;
    actorsRef.current = next;
    setActors(next);
  }, []);

  const moveDuration = useCallback((fromX: number, fromY: number, toX: number, toY: number) => {
    if (reducedMotionRef.current) return 120;
    return moveDurationMs({ x: fromX, y: fromY }, { x: toX, y: toY });
  }, []);

  // Sync the roster without disturbing characters that are already standing in the scene.
  // Newly unlocked characters simply join at their home spot; removed ones are dropped.
  useEffect(() => {
    const roster = charactersRef.current;
    const rosterIds = new Set(roster.map((character) => character.id));
    const previous = actorsRef.current;
    const next: NpcActors = {};
    let changed = false;
    for (const character of roster) {
      const existing = previous[character.id];
      if (existing) {
        next[character.id] = existing;
      } else {
        next[character.id] = makeInitialActor(character);
        changed = true;
      }
    }
    for (const id of Object.keys(previous)) {
      if (!rosterIds.has(id)) changed = true;
    }
    if (!changed) return;
    actorsRef.current = next;
    setActors(next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rosterKey, commit]);

  useEffect(() => {
    const roster = charactersRef.current;
    if (roster.length === 0) return;

    let disposed = false;
    const timeouts = new Set<number>();
    const schedule = (callback: () => void, delay: number) => {
      const id = window.setTimeout(() => {
        timeouts.delete(id);
        if (!disposed) callback();
      }, Math.max(0, delay));
      timeouts.add(id);
      return id;
    };

    const nextMoveAt: Record<string, number> = {};
    let conversationBusy = false;
    let lastConversationId: string | null = null;

    const clearBubble = (id: string, text?: string) => {
      commit((previous) => {
        const actor = previous[id];
        if (!actor || !actor.bubble || (text !== undefined && actor.bubble !== text)) return previous;
        return { ...previous, [id]: { ...actor, bubble: null } };
      });
    };

    // ---- wandering ----
    const wanderTick = window.setInterval(() => {
      if (pausedRef.current) return;
      const now = Date.now();
      const patches: Record<string, NpcActorState> = {};
      for (const character of charactersRef.current) {
        const actor = actorsRef.current[character.id];
        if (!actor || actor.phase !== "idle" || actor.bubble) continue;
        if (nextMoveAt[character.id] === undefined) {
          nextMoveAt[character.id] = now + randomBetween(1400, 5200);
          continue;
        }
        if (now < nextMoveAt[character.id]) continue;
        const target = chooseWanderTarget(actor, character.position);
        if (Math.abs(target.x - actor.x) < 0.4 && Math.abs(target.y - actor.y) < 0.4) {
          nextMoveAt[character.id] = now + randomBetween(1800, 3600);
          continue;
        }
        const duration = moveDuration(actor.x, actor.y, target.x, target.y);
        patches[character.id] = {
          ...actor,
          x: target.x,
          y: target.y,
          facing: target.facing,
          phase: "walking",
          moveMs: duration,
        };
        nextMoveAt[character.id] = now + duration + randomBetween(2600, 6200);
        const id = character.id;
        schedule(() => {
          commit((previous) => {
            const current = previous[id];
            if (!current || current.phase !== "walking") return previous;
            return { ...previous, [id]: { ...current, phase: "idle", moveMs: 0 } };
          });
        }, duration + 60);
      }
      if (Object.keys(patches).length > 0) {
        commit((previous) => ({ ...previous, ...patches }));
      }
    }, 850);

    // ---- two-character conversations ----
    const finishConversation = (conversation: Conversation) => {
      for (const id of conversation.participants) {
        commit((previous) => {
          const actor = previous[id];
          if (!actor) return previous;
          return { ...previous, [id]: { ...actor, phase: "idle", bubble: null, moveMs: 0 } };
        });
        nextMoveAt[id] = Date.now() + randomBetween(1800, 4400);
      }
      conversationBusy = false;
      lastConversationId = conversation.id;
    };

    const playConversationLine = (conversation: Conversation, index: number) => {
      if (index >= conversation.lines.length) {
        finishConversation(conversation);
        return;
      }
      const line = conversation.lines[index];
      const speaker = line.speaker;
      const other =
        conversation.participants[0] === speaker ? conversation.participants[1] : conversation.participants[0];
      commit((previous) => {
        if (!previous[speaker]) return previous;
        const next = { ...previous };
        next[speaker] = { ...next[speaker], bubble: line.text };
        if (next[other]) next[other] = { ...next[other], bubble: null };
        return next;
      });
      const displayMs = Math.min(6200, Math.max(2400, 1400 + line.text.length * 48));
      schedule(() => {
        clearBubble(speaker, line.text);
        schedule(() => playConversationLine(conversation, index + 1), 220);
      }, displayMs);
    };

    const startConversation = (conversation: Conversation) => {
      const [firstId, secondId] = conversation.participants;
      const first = actorsRef.current[firstId];
      const second = actorsRef.current[secondId];
      if (!first || !second) return false;
      conversationBusy = true;
      const targets = arrangeConversationPair(first, second);
      const firstDuration = moveDuration(first.x, first.y, targets.first.x, targets.first.y);
      const secondDuration = moveDuration(second.x, second.y, targets.second.x, targets.second.y);
      const firstFacing: 1 | -1 = targets.second.x >= targets.first.x ? 1 : -1;
      const secondFacing: 1 | -1 = firstFacing === 1 ? -1 : 1;
      commit((previous) => {
        if (!previous[firstId] || !previous[secondId]) return previous;
        return {
          ...previous,
          [firstId]: {
            ...previous[firstId],
            x: targets.first.x,
            y: targets.first.y,
            facing: firstFacing,
            phase: "chatting",
            moveMs: firstDuration,
            bubble: null,
          },
          [secondId]: {
            ...previous[secondId],
            x: targets.second.x,
            y: targets.second.y,
            facing: secondFacing,
            phase: "chatting",
            moveMs: secondDuration,
            bubble: null,
          },
        };
      });
      schedule(() => playConversationLine(conversation, 0), Math.max(firstDuration, secondDuration) + 200);
      return true;
    };

    const conversationTick = () => {
      if (pausedRef.current) {
        schedule(conversationTick, 4000);
        return;
      }
      schedule(conversationTick, randomBetween(CONVERSATION_MIN_MS, CONVERSATION_MAX_MS));
      if (conversationBusy) return;
      const current = actorsRef.current;
      const available = conversationsRef.current.filter((conversation) => {
        if (locationId && conversation.location !== locationId) return false;
        return conversation.participants.every((id) => {
          const actor = current[id];
          return actor && actor.phase !== "chatting";
        });
      });
      if (available.length === 0) return;
      const todayKey = getDateKey(new Date());
      const seen = new Set(getSeenConversationIds(todayKey));
      const unseen = available.filter((conversation) => !seen.has(conversation.id));
      const pool = unseen.length > 0 ? unseen : available;
      const fresh = pool.filter((conversation) => conversation.id !== lastConversationId);
      const conversation = pickRandom(fresh.length > 0 ? fresh : pool);
      if (!conversation) return;
      if (startConversation(conversation)) markConversationSeen(conversation.id, todayKey);
    };

    // ---- little chatter bubbles ----
    const chatterTick = () => {
      if (pausedRef.current) {
        schedule(chatterTick, 4000);
        return;
      }
      schedule(chatterTick, randomBetween(5200, 9800));
      if (conversationBusy) return;
      const current = actorsRef.current;
      const candidates = charactersRef.current.filter((character) => {
        const actor = current[character.id];
        return actor && actor.phase === "idle" && !actor.bubble;
      });
      const character = pickRandom(candidates);
      if (!character) return;
      const lines = character.chatter && character.chatter.length > 0 ? character.chatter : DEFAULT_CHATTER;
      const todayKey = getDateKey(new Date());
      const seen = new Set(getSeenChatter(character.id, todayKey));
      const unseen = lines.filter((line) => !seen.has(line));
      const text = pickRandom(unseen.length > 0 ? unseen : lines);
      if (!text) return;
      markChatterSeen(character.id, todayKey, text);
      commit((previous) => {
        const actor = previous[character.id];
        if (!actor || actor.bubble) return previous;
        return { ...previous, [character.id]: { ...actor, bubble: text } };
      });
      schedule(() => clearBubble(character.id, text), Math.min(5600, Math.max(3000, 1200 + text.length * 55)));
    };

    schedule(conversationTick, randomBetween(FIRST_CONVERSATION_MIN_MS, FIRST_CONVERSATION_MAX_MS));
    schedule(chatterTick, randomBetween(3200, 5500));

    return () => {
      disposed = true;
      window.clearInterval(wanderTick);
      for (const id of timeouts) window.clearTimeout(id);
      timeouts.clear();
    };
    // The simulation restarts when the location or conversation content changes. Roster changes
    // within the same location are synced separately so the remaining NPCs keep their places.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locationId, conversations, commit, moveDuration]);

  const views: NpcView[] = [];
  for (const character of characters) {
    const actor = actors[character.id];
    if (actor) views.push({ character, actor });
  }
  return views;
}
