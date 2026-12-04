import { pickText } from '../../../adapters/museumAdapter';
import type { LocalizedText, MuseumAchievement, MuseumKnowledge, SupportedLanguage } from '../../../types';
import { normalizeForSearch, stemToken, tokenizeNormalized } from '../../nlp/normalize';
import { ecoFeatures } from './config';

/** What a passage is about, derived from the museum field it comes from. */
export type PassageType = 'definition' | 'context' | 'technical' | 'impact' | 'simple' | 'scenario';

export interface Passage {
  achievementId: string;
  /** Stable id: `<achievement>#<type>.<n>`. */
  id: string;
  type: PassageType;
  language: SupportedLanguage;
  text: string;
  /** Stemmed tokens of the sentence. */
  tokens: Set<string>;
  hasYear: boolean;
  hasNumber: boolean;
  hasName: boolean;
}

const SENTENCE_BOUNDARY = /(?<=[.!?؟])\s+(?=[\p{Lu}\p{Lo}«"“(\d])/u;

export function splitSentences(text: string): string[] {
  return text
    .split(SENTENCE_BOUNDARY)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
}

export const stemOf = (token: string): string => (ecoFeatures.stemming ? stemToken(token) : token);
export const stemSet = (text: string): Set<string> => new Set(tokenizeNormalized(text).map(stemOf));

/**
 * Sentence-level view of the knowledge base, built lazily per entry and language and cached.
 * Lets the engine answer with the sentence that addresses the question instead of a whole entry.
 */
export class PassageStore {
  private readonly cache = new Map<string, Passage[]>();

  constructor(private readonly knowledge: MuseumKnowledge) {}

  forEntry(ach: MuseumAchievement, lang: SupportedLanguage): Passage[] {
    const key = `${ach.id}|${lang}`;
    const cached = this.cache.get(key);
    if (cached) return cached;
    const passages: Passage[] = [];
    const add = (type: PassageType, field: LocalizedText | undefined) => {
      const text = pickText(field, lang);
      if (!text) return;
      splitSentences(text).forEach((sentence, n) => {
        if (passages.some((p) => p.text === sentence)) return; // same text reused by a fallback field
        passages.push({
          achievementId: ach.id,
          id: `${ach.id}#${type}.${n}`,
          type,
          language: lang,
          text: sentence,
          tokens: stemSet(sentence),
          hasYear: /\b(?:19|20)\d{2}\b/.test(sentence),
          hasNumber: /\d/.test(sentence),
          hasName: /\p{Lu}\p{Ll}+\s+\p{Lu}\p{Ll}+/u.test(sentence) || /[؀-ۿ]/.test(sentence),
        });
      });
    };
    add('definition', ach.simpleDescription);
    add('context', ach.description);
    add('technical', ach.advancedNotes);
    add('impact', ach.socialImpact);
    add('simple', ach.childDescription);
    if (ach.status === 'future-scenario') add('scenario', ach.scenarioNotice);
    this.cache.set(key, passages);
    return passages;
  }

  byId(id: string): MuseumAchievement | undefined {
    return this.knowledge.byId.get(id);
  }
}

/** Share of term groups (a word and its equivalents) found in a token set. */
export function groupCoverage(tokens: Set<string>, termGroups: string[][]): number {
  if (termGroups.length === 0) return 0;
  let covered = 0;
  for (const group of termGroups) {
    if (group.some((term) => term.split(' ').every((word) => tokens.has(word)))) covered += 1;
  }
  return covered / termGroups.length;
}

export interface ScoredPassage {
  passage: Passage;
  /** Number of question term groups found in the sentence. */
  matched: number;
  score: number;
}

/**
 * Ranks the sentences of one entry for a question.
 * @param termGroups stemmed question words with their equivalents
 * @param cue what kind of fact the question asks for, if any
 * @param preferred passage types that suit the intent (small bonus)
 */
export function rankPassages(
  passages: Passage[],
  termGroups: string[][],
  cue: 'when' | 'who' | 'how-many' | null,
  preferred: PassageType[] = [],
): ScoredPassage[] {
  return passages
    .map((passage) => {
      const matched = Math.round(groupCoverage(passage.tokens, termGroups) * termGroups.length);
      let score = matched;
      if (cue === 'when' && passage.hasYear) score += 0.75;
      if (cue === 'how-many' && passage.hasNumber) score += 0.75;
      if (cue === 'who' && passage.hasName) score += 0.5;
      if (preferred.includes(passage.type)) score += 0.4;
      return { passage, matched, score };
    })
    .sort((a, b) => b.score - a.score);
}

/** Jaccard similarity of two token sets, used to drop sentences that repeat each other. */
export function similarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let common = 0;
  for (const token of a) if (b.has(token)) common += 1;
  return common / (a.size + b.size - common);
}

/** Keeps sentences in order, dropping any that mostly repeats an earlier one. */
export function dropRedundant(texts: string[], threshold = 0.6): string[] {
  const kept: Array<{ text: string; tokens: Set<string> }> = [];
  for (const text of texts) {
    const tokens = stemSet(text);
    const containsEarlier = kept.some((k) => similarity(k.tokens, tokens) >= threshold || normalizeForSearch(k.text).includes(normalizeForSearch(text)));
    if (!containsEarlier && text.trim()) kept.push({ text, tokens });
  }
  return kept.map((k) => k.text);
}
