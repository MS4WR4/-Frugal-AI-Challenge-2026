import MiniSearch from 'minisearch';
import type { AchievementStatus, MuseumAchievement, SupportedLanguage } from '../../types';
import { SUPPORTED_LANGUAGES } from '../../types';
import { ECO_CONFIG, ecoFeatures, rerankWeights } from '../engines/eco/config';
import { ConceptExpander } from '../nlp/concepts';
import { normalizeForSearch, stemToken, tokenizeNormalized } from '../nlp/normalize';
import { STOPWORDS } from '../nlp/queryAnalysis';

interface IndexedDocument {
  id: string;
  title: string;
  entities: string;
  keywords: string;
  summary: string;
  body: string;
  notes: string;
  year: string;
  category: string;
}

export interface KeywordSearchFilter {
  categoryIds?: string[];
  status?: AchievementStatus;
  yearFrom?: number;
  yearTo?: number;
}

export interface SearchContext {
  /** Year mentioned in the question, if any. */
  years?: number[];
  categoryIds?: string[];
  currentExhibitionId?: string;
  currentAchievementId?: string;
}

export interface KeywordSearchHit {
  id: string;
  /** BM25 score relative to a typical exact-title match in this collection (1 ≈ unmistakable). */
  score: number;
  /**
   * Share of the question found in the entry (0..1). Each content word counts in proportion to
   * its rarity in the collection, and an approximate (typo/prefix) match counts for less.
   */
  coverage: number;
  /** How many content words matched; an approximate match counts 0.6. */
  matched: number;
  /** Share of the question's content terms found in the entry's title or named entities (equivalents count). */
  titleCoverage: number;
  /** Share of the question's own words (no equivalents) that literally name the entry. */
  namedBy: number;
  /** True when at least one term only matched approximately (typo tolerance). */
  fuzzy: boolean;
  /** Final ranking score after reranking (lexical rank fused with the other signals). */
  rank: number;
}

interface DocumentSignals {
  titleTokens: Set<string>;
  entityTokens: Set<string>;
  /** Normalised, unstemmed text used for phrase (adjacent words) matching. */
  text: string;
}

/** Credit of a typo-tolerant or prefix match relative to an exact one. */
const APPROXIMATE_CREDIT = 0.6;

const joinAll = (text: Partial<Record<SupportedLanguage, string>> | undefined): string =>
  text ? SUPPORTED_LANGUAGES.map((l) => text[l] ?? '').join(' ') : '';

/** Proper names, acronyms and codes found in running text ("Yamanaka", "LIGO", "M87", "CRISPR-Cas9"). */
function extractEntities(text: string): string[] {
  const out: string[] = [];
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    const words = sentence.split(/\s+/);
    words.forEach((word, i) => {
      const clean = word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
      if (clean.length < 2) return;
      const acronym = /^[\p{Lu}\d][\p{Lu}\d-]+$/u.test(clean) && /\p{Lu}/u.test(clean);
      const code = /\p{L}/u.test(clean) && /\d/.test(clean);
      const proper = i > 0 && /^\p{Lu}\p{Ll}{2,}/u.test(clean);
      if (acronym || code || proper) out.push(clean);
    });
  }
  return out;
}

/**
 * Lexical retrieval layer of the Eco Engine.
 *
 * Stage 1 — MiniSearch (BM25+) over weighted fields, with typo tolerance, prefix search,
 *           light stemming and weighted concept expansion; bounded candidate list.
 * Stage 2 — rerank the candidates with signals BM25 cannot see: how much of the question each
 *           entry covers, title/entity hits, adjacent-word (phrase) hits, the year and theme
 *           asked for, and where the visitor currently is in the museum.
 *
 * All languages are indexed together, so a French question can reach an entry through its
 * English or Arabic keywords.
 */
export class MuseumKeywordIndex {
  private readonly byId = new Map<string, MuseumAchievement>();
  private readonly signals = new Map<string, DocumentSignals>();
  /** Number of entries containing each processed term (for rarity weighting). */
  private readonly documentFrequency = new Map<string, number>();
  private readonly index: MiniSearch<IndexedDocument>;
  readonly concepts: ConceptExpander;
  /**
   * Typical score of an unmistakable match in THIS collection: the median score obtained when
   * each entry is searched by its own title. BM25 scores depend on collection size and
   * vocabulary, so evidence thresholds are expressed relative to this value and stay meaningful
   * when the host museum replaces the knowledge base.
   */
  readonly referenceScore: number;

  constructor(achievements: MuseumAchievement[], extraSynonyms: string[][] = []) {
    this.concepts = new ConceptExpander(extraSynonyms);
    this.index = new MiniSearch<IndexedDocument>({
      fields: ['title', 'entities', 'keywords', 'summary', 'body', 'notes', 'year', 'category'],
      storeFields: ['id'],
      tokenize: tokenizeNormalized,
      processTerm: (term) => this.process(term) || null,
    });

    const docs: IndexedDocument[] = [];
    for (const ach of achievements) {
      this.byId.set(ach.id, ach);
      const keywords = SUPPORTED_LANGUAGES.flatMap((l) => ach.keywords[l] ?? []).join(' ');
      const titles = joinAll(ach.title);
      const prose = `${joinAll(ach.description)} ${joinAll(ach.advancedNotes)}`;
      const entities = Array.from(new Set(extractEntities(`${titles}. ${prose}`))).join(' ');
      const doc: IndexedDocument = {
        id: ach.id,
        title: normalizeForSearch(titles),
        entities: normalizeForSearch(entities),
        keywords: normalizeForSearch(keywords),
        summary: normalizeForSearch(joinAll(ach.simpleDescription)),
        body: normalizeForSearch(`${joinAll(ach.description)} ${joinAll(ach.socialImpact)}`),
        notes: normalizeForSearch(`${joinAll(ach.advancedNotes)} ${joinAll(ach.childDescription)}`),
        year: String(ach.year),
        category: normalizeForSearch(`${ach.category} ${ach.exhibitionId}`.replace(/[-_]/g, ' ')),
      };
      docs.push(doc);
      this.signals.set(ach.id, {
        titleTokens: new Set(doc.title.split(' ').map((t) => this.process(t))),
        entityTokens: new Set(`${doc.entities} ${doc.keywords}`.split(' ').map((t) => this.process(t))),
        text: ` ${doc.title} ${doc.keywords} ${doc.summary} ${doc.body} ${doc.notes} `,
      });
    }
    for (const doc of docs) {
      const terms = new Set(`${doc.title} ${doc.entities} ${doc.keywords} ${doc.summary} ${doc.body} ${doc.notes}`.split(' ').map((t) => this.process(t)));
      for (const term of terms) this.documentFrequency.set(term, (this.documentFrequency.get(term) ?? 0) + 1);
    }
    this.index.addAll(docs);
    this.referenceScore = this.computeReferenceScore(docs);
  }

  /** Rarity of a term in this collection: common words ("world") weigh little, rare ones a lot. */
  private rarity(term: string): number {
    const df = this.documentFrequency.get(term);
    return Math.log(1 + this.byId.size / (df ?? 0.5));
  }

  /** Term form used on both sides (index and question). */
  process(term: string): string {
    const norm = normalizeForSearch(term);
    return ecoFeatures.stemming ? stemToken(norm) : norm;
  }

  private computeReferenceScore(docs: IndexedDocument[]): number {
    const step = Math.max(1, Math.floor(docs.length / 40));
    const scores: number[] = [];
    for (let i = 0; i < docs.length; i += step) {
      const doc = docs[i]!;
      const title = doc.title.split(' ').filter((t) => t.length >= 2 && !STOPWORDS.has(t)).slice(0, 4).join(' ');
      if (!title) continue;
      const self = this.index.search(title, { boost: ECO_CONFIG.fieldBoost, combineWith: 'OR' }).find((r) => r.id === doc.id);
      if (self) scores.push(self.score);
    }
    scores.sort((a, b) => a - b);
    return scores[Math.floor(scores.length / 2)] ?? 1;
  }

  /**
   * Each question word together with its equivalents, in processed form. Words that belong to a
   * multi-word concept present in the question ("vie privée") also inherit that concept's
   * equivalents ("confidentialité", "privacy").
   */
  termGroups(contentTerms: string[], normalizedQuery = contentTerms.join(' ')): string[][] {
    const processPhrase = (phrase: string) => phrase.split(' ').map((w) => this.process(w)).join(' ');
    const phraseEquivalents = this.concepts.phrasesIn(normalizedQuery);
    return contentTerms.map((term) => {
      const group = new Set<string>([this.process(term), ...this.concepts.equivalentsOf(term).map(processPhrase)]);
      for (const { phrase, equivalents } of phraseEquivalents) {
        if (phrase.split(' ').includes(term)) for (const eq of equivalents) group.add(processPhrase(eq));
      }
      return Array.from(group);
    });
  }

  search(
    normalizedQuery: string,
    contentTerms: string[],
    filter?: KeywordSearchFilter,
    context: SearchContext = {},
    limit: number = ECO_CONFIG.retrieval.rerankTop,
  ): KeywordSearchHit[] {
    const queryTokens = normalizedQuery.split(' ').filter((tok) => tok.length >= 2 && !STOPWORDS.has(tok));
    if (queryTokens.length === 0) return [];
    const cleanQuery = queryTokens.join(' ');

    /* ---- Stage 1: weighted expansion + BM25 candidates ---- */
    const weights = new Map<string, number>();
    const expansions = ecoFeatures.expansion
      ? this.concepts.expand(cleanQuery, { equivalent: ECO_CONFIG.expansion.equivalentWeight, related: ECO_CONFIG.expansion.relatedWeight }, ECO_CONFIG.expansion.maxTerms)
      : [];
    for (const { term, weight } of expansions) weights.set(this.process(term), weight);
    for (const token of queryTokens) weights.set(this.process(token), 1); // original words always win
    const fullQuery = [cleanQuery, ...expansions.map((e) => e.term)].join(' ');

    const passes = (id: string): boolean => {
      if (!filter) return true;
      const ach = this.byId.get(id);
      if (!ach) return false;
      if (filter.status && ach.status !== filter.status) return false;
      if (filter.yearFrom !== undefined && ach.year < filter.yearFrom) return false;
      if (filter.yearTo !== undefined && ach.year > filter.yearTo) return false;
      if (filter.categoryIds?.length && !filter.categoryIds.includes(ach.category) && !filter.categoryIds.includes(ach.exhibitionId)) return false;
      return true;
    };

    const results = this.index.search(fullQuery, {
      boost: ECO_CONFIG.fieldBoost,
      boostTerm: (term) => weights.get(term) ?? 1,
      prefix: (term) => term.length >= 4,
      // Typo tolerance: one edit for 5–8 letters, two for longer words. Short words stay exact.
      fuzzy: (term) => (term.length >= 9 ? 2 : term.length >= 5 ? 1 : false),
      combineWith: 'OR',
      filter: (r) => passes(r.id as string),
    });

    /* ---- Stage 2: rerank a bounded candidate list ---- */
    const groups = this.termGroups(contentTerms, cleanQuery);
    const literal = contentTerms.map((t) => this.process(t));
    const inSet = (set: Set<string>) => groups.filter((group) => group.some((t) => t.split(' ').every((word) => set.has(word)))).length;
    const bigrams: string[] = [];
    for (let i = 0; i + 1 < contentTerms.length; i++) bigrams.push(` ${contentTerms[i]} ${contentTerms[i + 1]}`);
    const w = rerankWeights;
    const candidates = results.slice(0, ecoFeatures.rerank ? ECO_CONFIG.retrieval.candidates : limit);
    const topScore = candidates[0]?.score ?? 1;

    const hits = candidates.map((r, lexicalRank) => {
      const id = r.id as string;
      const ach = this.byId.get(id)!;
      const sig = this.signals.get(id)!;
      const matchedTerms = new Set(r.queryTerms);
      const exactTerms = new Set(r.terms);
      let weightTotal = 0;
      let weightCovered = 0;
      let matched = 0;
      for (const group of groups) {
        // The word's weight is its own rarity; a word absent from the collection is maximally distinctive.
        const weight = this.rarity(group[0]!);
        weightTotal += weight;
        let credit = 0;
        for (const member of group) {
          const words = member.split(' ');
          if (!words.every((word) => matchedTerms.has(word))) continue;
          credit = Math.max(credit, words.every((word) => exactTerms.has(word)) ? 1 : APPROXIMATE_CREDIT);
        }
        weightCovered += weight * credit;
        matched += credit;
      }
      const coverage = weightTotal > 0 ? weightCovered / weightTotal : 0;
      const inTitle = inSet(sig.titleTokens);
      const inEntities = inSet(sig.entityTokens);
      const titleCoverage = groups.length > 0 ? Math.max(inTitle, inEntities) / groups.length : 0;
      const phrase = bigrams.length > 0 ? bigrams.filter((b) => sig.text.includes(b)).length / bigrams.length : 0;
      const yearHit = context.years?.includes(ach.year) ? 1 : 0;
      const categoryHit = context.categoryIds?.some((c) => c === ach.category || c === ach.exhibitionId) ? 1 : 0;
      const contextHit = id === context.currentAchievementId ? 1 : context.currentExhibitionId === ach.exhibitionId ? 0.5 : 0;

      let rank = r.score / this.referenceScore;
      if (ecoFeatures.rerank) {
        rank =
          w.lexical * (r.score / topScore) +
          w.coverage * coverage +
          w.title * (groups.length > 0 ? inTitle / groups.length : 0) +
          w.entity * (groups.length > 0 ? inEntities / groups.length : 0) +
          w.phrase * phrase +
          w.year * yearHit +
          w.category * categoryHit +
          w.context * contextHit -
          lexicalRank * 0.001; // stable tie-break: keep the BM25 order
      }
      return {
        id,
        score: r.score / this.referenceScore,
        coverage,
        matched,
        titleCoverage,
        namedBy: literal.length > 0 ? literal.filter((t) => sig.titleTokens.has(t) || sig.entityTokens.has(t)).length / literal.length : 0,
        fuzzy: r.queryTerms.some((qt) => !exactTerms.has(qt)),
        rank,
      };
    });
    return hits.sort((a, b) => b.rank - a.rank).slice(0, limit);
  }
}
