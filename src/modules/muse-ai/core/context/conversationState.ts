import type { MuseumKnowledge, QueryIntent } from '../../types';

/**
 * Compact, bounded memory of the conversation, kept on the device.
 * It stores museum entry ids and the last intent only — never the visitor's words or identity.
 */
export interface ConversationState {
  /** The single entry the conversation is currently about, if unambiguous. */
  focusId?: string;
  /** The entry discussed just before the current focus ("compare it with the previous one"). */
  previousFocusId?: string;
  /** Entries cited by the last answer (several after a list, a comparison or a recommendation). */
  lastCitedIds: string[];
  /** Entries already shown, most recent last, so "another example" proposes something new. */
  shownIds: string[];
  lastCategory?: string;
  lastIntent?: QueryIntent;
}

const SHOWN_LIMIT = 16;

export const emptyConversation = (): ConversationState => ({ lastCitedIds: [], shownIds: [] });

/** Folds one answer into the state. `singleTopic` is true when the answer was about one entry. */
export function updateConversation(
  state: ConversationState,
  turn: { citedIds: string[]; category?: string; intent?: QueryIntent; singleTopic: boolean },
): ConversationState {
  if (turn.citedIds.length === 0) return { ...state, lastIntent: turn.intent };
  const focusId = turn.singleTopic ? turn.citedIds[0] : undefined;
  const shownIds = [...state.shownIds.filter((id) => !turn.citedIds.includes(id)), ...turn.citedIds].slice(-SHOWN_LIMIT);
  return {
    focusId,
    previousFocusId: focusId && state.focusId && state.focusId !== focusId ? state.focusId : focusId ? state.previousFocusId : state.focusId ?? state.previousFocusId,
    lastCitedIds: turn.citedIds.slice(0, 8),
    shownIds,
    lastCategory: turn.category ?? state.lastCategory,
    lastIntent: turn.intent,
  };
}

/** Rebuilds the state from the entries cited by earlier answers (oldest first). */
export function conversationFromHistory(history: string[][], knowledge: MuseumKnowledge): ConversationState {
  let state = emptyConversation();
  for (const citedIds of history) {
    const known = citedIds.filter((id) => knowledge.byId.has(id));
    state = updateConversation(state, {
      citedIds: known,
      category: known[0] ? knowledge.byId.get(known[0])!.category : undefined,
      singleTopic: known.length === 1,
    });
  }
  return state;
}
