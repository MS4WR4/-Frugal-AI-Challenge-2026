import type {
  AnswerBlock,
  AnswerOutcome,
  DetailLevel,
  EvidenceBand,
  EvidenceItem,
  MuseumAchievement,
  MuseumDomainId,
  MuseumContextState,
  MuseumKnowledge,
  MuseumSource,
  NavigationAction,
  QueryIntent,
  SupportedLanguage,
} from '../../../types';
import { isFallbackText, pickText } from '../../../adapters/museumAdapter';
import type { ConversationState } from '../../context/conversationState';
import type { CategoryLexicon } from '../../nlp/categoryLexicon';
import { analyzeQuery, type QueryAnalysis } from '../../nlp/queryAnalysis';
import type { KeywordSearchHit, MuseumKeywordIndex } from '../../retrieval/keywordIndex';
import { THRESHOLDS, lexicalBand, semanticBand, strongerBand, type SemanticSignal } from '../../retrieval/thresholds';
import { blocksToText, entryRef } from './compose';
import { ecoFeatures, rerankWeights } from './config';
import { PassageStore, dropRedundant, groupCoverage, rankPassages, splitSentences, stemSet, type PassageType } from './passages';
import { tpl } from './templates';

export interface EngineRequest {
  query: string;
  language: SupportedLanguage;
  detailLevel: DetailLevel;
  knowledge: MuseumKnowledge;
  index: MuseumKeywordIndex;
  lexicon: CategoryLexicon;
  context: MuseumContextState;
  /** Compact memory of the conversation (see conversationState.ts). */
  conversation?: ConversationState;
  /** Entries cited by the previous answer. Used only when `conversation` is not provided. */
  lastCitedIds: string[];
  /** Explicit anchor (e.g. the "Simplify" button on an answer). */
  anchorId?: string;
  /**
   * A choice the visitor made in the guided steps of the interface: a domain to browse or an
   * exhibition they are interested in. It replaces the guesswork of language analysis; the
   * answer is still composed from the knowledge base.
   */
  guide?: { domain?: MuseumDomainId; domainLabel?: string; exhibitionId?: string };
  /** Optional semantic ranking supplied by the Smart Engine. Never set in Eco mode. */
  semantic?: { hits: Array<{ id: string; score: number }>; signal: SemanticSignal };
  /** Shared sentence cache; created on demand when omitted. */
  passages?: PassageStore;
}

export interface EngineResult {
  language: SupportedLanguage;
  intent: QueryIntent;
  analysis: QueryAnalysis;
  band: EvidenceBand;
  /** Band reached by lexical retrieval alone (used by the router to decide on Smart). */
  lexicalBand: EvidenceBand;
  evidence: EvidenceItem[];
  /** Structured answer. */
  blocks: AnswerBlock[];
  /** Plain-text rendering of `blocks`. */
  text: string;
  outcome: AnswerOutcome;
  cited: MuseumAchievement[];
  sources: MuseumSource[];
  navigation: NavigationAction[];
  suggestions: string[];
  isUncertain: boolean;
  hassaniyaProvisional: boolean;
  /** True when the question is open enough that generated synthesis could add value. */
  isComplex: boolean;
  /** True when the answer came from metadata (year, theme, exhibitions), not text search. */
  isStructured: boolean;
  /** True when the answer is about exactly one entry (it becomes the conversation focus). */
  singleTopic: boolean;
  /** Real time spent in each stage of this answer, in milliseconds. */
  timings: { understandMs: number; retrieveMs: number; composeMs: number };
}

const TOPICAL: QueryIntent[] = ['search', 'factual', 'definition', 'explain', 'simplify', 'detail', 'impact', 'navigate', 'unknown'];
const passageStores = new WeakMap<MuseumKnowledge, PassageStore>();
const now = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now());

function storeFor(knowledge: MuseumKnowledge): PassageStore {
  let store = passageStores.get(knowledge);
  if (!store) {
    store = new PassageStore(knowledge);
    passageStores.set(knowledge, store);
  }
  return store;
}

/** Rank fusion of the lexical order and, when the Smart Engine supplied one, the semantic order. */
function fuse(
  knowledge: MuseumKnowledge,
  keywordHits: KeywordSearchHit[],
  semanticHits: Array<{ id: string; score: number }>,
  bridged: boolean,
): EvidenceItem[] {
  const K = 60;
  const items = new Map<string, EvidenceItem>();
  const ensure = (id: string): EvidenceItem | null => {
    const existing = items.get(id);
    if (existing) return existing;
    const achievement = knowledge.byId.get(id);
    if (!achievement) return null;
    const item: EvidenceItem = { achievement, keywordScore: 0, coverage: 0, fusedScore: 0, matchedBy: [] };
    items.set(id, item);
    return item;
  };
  keywordHits.forEach((hit, rank) => {
    const item = ensure(hit.id);
    if (!item) return;
    item.keywordScore = hit.score;
    item.coverage = hit.coverage;
    item.fusedScore += 1 / (K + rank + 1);
    item.matchedBy.push(hit.fuzzy ? 'fuzzy' : 'keyword');
    if (bridged) item.matchedBy.push('hassaniya-bridge');
  });
  semanticHits.forEach((hit, rank) => {
    const item = ensure(hit.id);
    if (!item) return;
    item.semanticScore = hit.score;
    item.fusedScore += 1 / (K + rank + 1);
    item.matchedBy.push('semantic');
  });
  return Array.from(items.values()).sort((a, b) => b.fusedScore - a.fusedScore);
}

function collectSources(cited: MuseumAchievement[]): MuseumSource[] {
  const seen = new Set<string>();
  const out: MuseumSource[] = [];
  for (const ach of cited) {
    for (const src of ach.sources) {
      const key = `${src.label}|${src.url ?? ''}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(src);
    }
  }
  return out.slice(0, 6);
}

/**
 * Eco Engine 2 — contextual, fully local intelligence. No neural model, no network.
 *
 *   understand  → language, intent, question type, dates, themes, topic words, references
 *   retrieve    → weighted concept expansion, BM25 candidates, multi-signal reranking
 *   select      → the sentences of the best entries that actually address the question
 *   compose     → an answer structured for the intent, assembled only from museum text
 *   validate    → requested year/entity present, imagined scenarios labelled, honest outcome
 *
 * It never generates free text: every sentence comes from the museum data or a fixed template.
 * The Smart Engine reuses this function, passing an additional semantic ranking.
 */
/** Most entries shown in one list or timeline; the rest is announced, not hidden. */
const LIST_LIMIT = 12;

export function runEcoEngine(req: EngineRequest): EngineResult {
  const t0 = now();
  const { knowledge, index, lexicon, context } = req;
  const years = knowledge.achievements.map((a) => a.year);
  const era = { min: years.length ? Math.min(...years) : 0, max: years.length ? Math.max(...years) : 0 };
  const analysis = analyzeQuery(req.query, req.language, lexicon, era);
  const lang = analysis.language;
  const contentTerms = analysis.contentTerms;
  const hasTopic = contentTerms.length > 0;
  const passages = req.passages ?? storeFor(knowledge);
  const conversation: ConversationState = req.conversation ?? {
    lastCitedIds: req.lastCitedIds,
    shownIds: req.lastCitedIds,
    focusId: req.lastCitedIds.length === 1 ? req.lastCitedIds[0] : undefined,
  };
  const get = (id: string | undefined) => (id ? knowledge.byId.get(id) : undefined);
  const label = (id: string) => lexicon.label(id, lang);
  const t1 = now();

  /* ============================== Retrieve ============================== */
  let intent = analysis.intent;
  const groups = index.termGroups(contentTerms, analysis.normalized);
  let keywordHits: KeywordSearchHit[] = [];
  if (hasTopic) {
    keywordHits = index.search(
      analysis.normalized,
      contentTerms,
      {
        status: analysis.statusFilter,
        yearFrom: analysis.yearRange?.from,
        yearTo: analysis.yearRange?.to,
      },
      {
        years: analysis.years,
        categoryIds: analysis.categoryIds,
        currentExhibitionId: context.currentExhibitionId,
        currentAchievementId: context.currentAchievementId,
      },
    );
    if (ecoFeatures.passages && ecoFeatures.rerank && keywordHits.length > 1) {
      // Passage signal: an entry with ONE sentence covering the question beats scattered matches.
      for (const hit of keywordHits) {
        const best = Math.max(0, ...passages.forEntry(get(hit.id)!, lang).map((p) => groupCoverage(p.tokens, groups)));
        hit.rank += rerankWeights.passage * best;
      }
      keywordHits.sort((a, b) => b.rank - a.rank);
    }
  }
  let lexBand: EvidenceBand = 'none';
  if (keywordHits.length > 0) {
    const top = keywordHits[0]!;
    lexBand = lexicalBand(top.score, top.coverage, top.matched, top.namedBy);
  }
  const semBand = hasTopic ? semanticBand(req.semantic?.signal) : 'none';
  // The meaning-based ranking counts only when it is evidence: either its best entry clearly
  // stands out, or — when words found little — both rankings independently point at the same
  // entry. A ranking that does not stand out is ignored, so Smart never answers where Eco
  // would rightly decline.
  const semanticTop = req.semantic?.hits[0]?.id;
  const agreesWeak = lexBand === 'weak' && keywordHits.slice(0, 5).some((h) => h.id === semanticTop);
  const corroborated = lexBand === 'none' && semBand === 'none' && keywordHits.slice(0, 3).some((h) => h.id === semanticTop && h.matched >= 2);
  const useSemantic = hasTopic && !!req.semantic && (semBand !== 'none' || agreesWeak || corroborated);
  const evidence = fuse(knowledge, keywordHits, useSemantic ? req.semantic!.hits : [], analysis.hassaniyaBridged);
  let band = strongerBand(lexBand, semBand);
  if (useSemantic && (lexBand === 'none' || lexBand === 'weak')) {
    // Words alone found little: the meaning-based ranking chooses the leading entry.
    const position = evidence.findIndex((e) => e.achievement.id === semanticTop);
    if (position > 0) evidence.unshift(...evidence.splice(position, 1));
    // Two weak signals that agree make a hedged answer, never a confident one.
    if (corroborated) band = 'weak';
  }

  /* ============================== Resolve references ============================== */
  let anchor = get(req.anchorId);
  let needsClarification: MuseumAchievement[] = [];
  let clarifyChoice = false;
  const onScreen = get(context.currentAchievementId);
  if (!anchor && TOPICAL.includes(intent)) {
    if (analysis.isDeictic && onScreen) {
      anchor = onScreen;
    } else if (!hasTopic) {
      anchor = get(conversation.focusId) ?? (conversation.lastCitedIds.length === 0 ? onScreen : undefined);
      if (!anchor && analysis.isDeictic) {
        if (context.currentExhibitionId) {
          intent = 'by-category';
          analysis.categoryIds = [context.currentExhibitionId];
        } else if (context.currentTimelineYear !== undefined) {
          intent = 'by-year';
          analysis.years = [context.currentTimelineYear];
        }
      } else if (!anchor && conversation.lastCitedIds.length > 1) {
        // "Explain it" after a list: several entries are plausible. Ask instead of guessing.
        needsClarification = conversation.lastCitedIds.map((id) => get(id)).filter((a): a is MuseumAchievement => Boolean(a)).slice(0, 5);
      }
      if (!anchor && needsClarification.length === 0 && analysis.mentionsEntry && TOPICAL.includes(intent) && intent !== 'unknown' && intent !== 'navigate') {
        // "Explain this achievement" with nothing on screen and no earlier topic: help the visitor
        // choose one — the current room first, then a spread over the years.
        const all = knowledge.achievements;
        const local = context.currentExhibitionId ? all.filter((a) => a.exhibitionId === context.currentExhibitionId) : [];
        const step = Math.max(1, Math.floor(all.length / 5));
        const spread = all.filter((_, position) => position % step === Math.floor(step / 2));
        needsClarification = [...new Set([...local, ...spread])].slice(0, 5);
        clarifyChoice = true;
      }
    } else if (band === 'none' || band === 'weak') {
      // A short follow-up with a new word ("and the mirror?"): stay on the current entry if it covers it.
      const focus = get(conversation.focusId) ?? onScreen;
      if (focus) {
        const best = Math.max(0, ...passages.forEntry(focus, lang).map((p) => groupCoverage(p.tokens, groups)));
        if (best >= 0.5) anchor = focus;
      }
    }
  }
  if (anchor && TOPICAL.includes(intent)) {
    if (intent === 'unknown') intent = 'explain';
    band = 'strong';
  }
  const t2 = now();

  /* ============================== Compose ============================== */
  const blocks: AnswerBlock[] = [];
  let cited: MuseumAchievement[] = [];
  let outcome: AnswerOutcome = 'supported';
  let isStructured = false;
  let singleTopic = false;
  const navigation: NavigationAction[] = [];
  const suggestions: string[] = [];
  const sugAbout = (a: MuseumAchievement | undefined) => a && suggestions.push(tpl(lang, 'sugAbout', { title: pickText(a.title, lang) }));

  // Guided steps of the interface: the visitor chose a domain or an interest.
  const guideDomain = req.guide?.domain;
  if (req.guide?.exhibitionId && knowledge.achievements.some((a) => a.exhibitionId === req.guide!.exhibitionId || a.category === req.guide!.exhibitionId)) {
    analysis.categoryIds = [req.guide.exhibitionId];
    analysis.wantsStart = false;
    intent = 'recommend';
    needsClarification = [];
  }

  // "Medicine in 2020": a single year narrows a themed list exactly like a range does.
  const singleYear =
    !analysis.yearRange && analysis.years.length === 1 && (intent === 'by-category' || intent === 'timeline') ? analysis.years[0] : undefined;
  const inScope = (a: MuseumAchievement): boolean =>
    (!analysis.statusFilter || a.status === analysis.statusFilter) &&
    (singleYear === undefined || a.year === singleYear) &&
    (!analysis.yearRange || (a.year >= analysis.yearRange.from && a.year <= analysis.yearRange.to));
  const inCategory = (ids: string[]) =>
    knowledge.achievements.filter((a) => (ids.includes(a.category) || ids.includes(a.exhibitionId)) && inScope(a)).sort((a, b) => a.year - b.year);
  const firstSentence = (text: string): string => splitSentences(text)[0] ?? text;

  /** Answer about one entry, shaped by the intent and by the sentence that addresses the question. */
  const composeEntry = (primary: MuseumAchievement, mode: QueryIntent, leadIn?: string): void => {
    singleTopic = true;
    cited = [primary];
    const level: DetailLevel = mode === 'simplify' ? 'simple' : mode === 'detail' ? 'advanced' : req.detailLevel;
    const simple = pickText(analysis.wantsChildLevel ? primary.childDescription : primary.simpleDescription, lang);
    const description = pickText(primary.description, lang);
    const notes = pickText(primary.advancedNotes, lang);
    const impact = pickText(primary.socialImpact, lang);

    // Which sentence answers the question? Look at the words the title does not already explain.
    const titleTokens = stemSet(pickText(primary.title, lang));
    const residual = groups.filter((group) => !group.some((t) => t.split(' ').every((w) => titleTokens.has(w))));
    const cue = analysis.questionType === 'when' || analysis.questionType === 'who' || analysis.questionType === 'how-many' ? analysis.questionType : null;
    const preferred: PassageType[] = mode === 'impact' || analysis.questionType === 'why' ? ['impact'] : mode === 'detail' ? ['technical'] : mode === 'definition' ? ['definition'] : [];
    const ranked = ecoFeatures.passages ? rankPassages(passages.forEntry(primary, lang), residual.length ? residual : groups, cue, preferred) : [];
    const best = ranked[0];
    const cueSatisfied = best && ((cue === 'when' && best.passage.hasYear) || (cue === 'how-many' && best.passage.hasNumber) || (cue === 'who' && best.passage.hasName));
    const direct = best && (best.matched >= 1 || (cue && cueSatisfied)) ? best.passage : undefined;

    if (leadIn) blocks.push({ type: 'text', text: leadIn });
    blocks.push({ type: 'heading', entry: entryRef(primary, lang) });
    const body: Array<{ label?: string; text: string }> = [];

    if (mode === 'factual') {
      if (direct && (!cue || cueSatisfied)) {
        blocks.push({ type: 'lead', text: direct.text });
      } else {
        outcome = 'partial';
        blocks.push({ type: 'note', tone: 'uncertain', text: tpl(lang, 'factMissing') });
        blocks.push({ type: 'lead', text: simple });
      }
      body.push({ label: tpl(lang, 'inBrief'), text: simple });
    } else if (mode === 'simplify' || (level === 'simple' && mode !== 'impact')) {
      blocks.push({ type: 'lead', text: simple });
    } else if (mode === 'impact') {
      if (impact) {
        blocks.push({ type: 'lead', text: impact });
        body.push({ label: tpl(lang, 'inBrief'), text: simple });
      } else {
        outcome = 'partial';
        blocks.push({ type: 'note', tone: 'uncertain', text: tpl(lang, 'factMissing') });
        blocks.push({ type: 'lead', text: simple });
      }
    } else if (mode === 'definition') {
      blocks.push({ type: 'lead', text: simple });
      if (direct && direct.type !== 'definition' && direct.type !== 'simple') body.push({ text: direct.text });
      else body.push({ label: tpl(lang, 'context'), text: firstSentence(description) });
      if (level === 'advanced') body.push({ label: tpl(lang, 'goingFurther'), text: notes });
    } else if (mode === 'explain' || mode === 'detail' || level === 'advanced') {
      blocks.push({ type: 'lead', text: simple });
      const why = { label: tpl(lang, 'why'), text: impact };
      const ctx = { label: tpl(lang, 'context'), text: description };
      body.push(...(analysis.questionType === 'why' ? [why, ctx] : [ctx]));
      if (mode === 'detail' || level === 'advanced') body.push({ label: tpl(lang, 'goingFurther'), text: notes });
      if (analysis.questionType !== 'why') body.push(why);
    } else {
      // General "tell me about X": the full description, plus the precise sentence asked for, if any.
      blocks.push({ type: 'lead', text: description || simple });
      if (direct && (direct.type === 'technical' || direct.type === 'impact') && best!.matched >= 1 && residual.length > 0) {
        body.push({ label: tpl(lang, direct.type === 'impact' ? 'why' : 'goingFurther'), text: direct.text });
      }
    }

    // Evidence selection: keep complementary text only, drop what repeats the lead.
    const lead = blocks.filter((b): b is Extract<AnswerBlock, { type: 'lead' }> => b.type === 'lead').map((b) => b.text);
    const kept = dropRedundant([...lead, ...body.map((b) => b.text)]).slice(lead.length);
    for (const item of body) if (item.text && kept.includes(item.text)) blocks.push({ type: 'text', ...item });

    if (isFallbackText(primary.description, lang) && lang !== 'mey') blocks.push({ type: 'note', tone: 'info', text: tpl(lang, 'fallbackLanguage') });

    // Validation: a year asked for must be the entry's year or appear in the answer.
    const askedYear = analysis.years.length === 1 ? analysis.years[0]! : undefined;
    if (askedYear && askedYear !== primary.year && !blocksToText(blocks, lang).includes(String(askedYear))) {
      outcome = 'partial';
      blocks.push({ type: 'note', tone: 'uncertain', text: tpl(lang, 'yearMismatch', { year: askedYear, actual: primary.year }) });
    }

    const related = primary.relatedIds.map((id) => get(id)).filter((a): a is MuseumAchievement => Boolean(a));
    if (mode !== 'simplify' && level !== 'simple' && mode !== 'factual' && related.length > 0) {
      blocks.push({ type: 'list', title: tpl(lang, 'seeAlso'), items: related.slice(0, 2).map((a) => entryRef(a, lang)) });
    }
    // Follow-ups that the engine can really answer, chosen from what was NOT just shown.
    if (mode !== 'simplify' && level !== 'simple' && !analysis.wantsChildLevel) suggestions.push(tpl(lang, 'sugSimpler'));
    if (mode !== 'detail' && notes) suggestions.push(tpl(lang, 'sugDetail'));
    if (impact && mode !== 'impact' && mode !== 'explain' && mode !== 'detail') suggestions.push(tpl(lang, 'sugImpact'));
    if (related[0]) suggestions.push(tpl(lang, 'sugCompare', { title: pickText(related[0].title, lang) }));
    suggestions.push(tpl(lang, 'sugExample'));
  };

  const composeList = (kind: 'list' | 'timeline', title: string, items: MuseumAchievement[], withText: boolean): void => {
    // The header states how many entries match: never show fewer without saying so.
    cited = items.slice(0, LIST_LIMIT);
    blocks.push({ type: kind, title, items: cited.map((a) => entryRef(a, lang, withText ? pickText(a.simpleDescription, lang) : undefined)) });
    if (items.length > cited.length) blocks.push({ type: 'note', tone: 'info', text: tpl(lang, 'moreItems', { count: items.length - cited.length }) });
  };

  if (guideDomain) {
    // Every entry the host attached to this official domain, in date order. Rows stay short:
    // the interface opens each one on request.
    isStructured = true;
    const items = knowledge.achievements.filter((a) => a.domain === guideDomain).sort((a, b) => a.year - b.year);
    if (items.length > 0) {
      composeList('list', tpl(lang, 'categoryHeader', { category: req.guide?.domainLabel ?? guideDomain, count: items.length }), items, false);
      sugAbout(cited[0]);
    } else {
      outcome = 'out-of-scope';
    }
  } else if (needsClarification.length > 0) {
    outcome = 'clarification';
    blocks.push({ type: 'lead', text: tpl(lang, clarifyChoice ? 'clarifyChoice' : 'clarify') });
    blocks.push({ type: 'list', items: needsClarification.map((a) => entryRef(a, lang)) });
    needsClarification.slice(0, 3).forEach(sugAbout);
  } else if (intent === 'greeting') {
    isStructured = true;
    blocks.push({ type: 'lead', text: tpl(lang, 'greeting') }, { type: 'text', text: tpl(lang, 'help') });
  } else if (intent === 'by-year') {
    isStructured = true;
    const year = analysis.years[0]!;
    const items = knowledge.achievements.filter((a) => a.year === year);
    if (items.length > 0) {
      composeList('timeline', tpl(lang, 'yearHeader', { year, count: items.length }), items, true);
    } else {
      const nearest = [...knowledge.achievements].sort((a, b) => Math.abs(a.year - year) - Math.abs(b.year - year)).slice(0, 3).sort((a, b) => a.year - b.year);
      outcome = nearest.length ? 'partial' : 'insufficient';
      composeList('timeline', tpl(lang, 'yearNone', { year }), nearest, false);
    }
    sugAbout(cited[0]);
  } else if (intent === 'timeline' || intent === 'by-category') {
    isStructured = true;
    const themed = analysis.categoryIds.length > 0;
    let items: MuseumAchievement[];
    if (themed) items = inCategory(analysis.categoryIds);
    else if (hasTopic) {
      // "Timeline of vaccines": entries retrieved for the topic, in chronological order.
      items = keywordHits.filter((h) => lexicalBand(h.score, h.coverage, h.matched, h.namedBy) !== 'none').map((h) => get(h.id)!).filter(inScope).sort((a, b) => a.year - b.year);
    } else items = knowledge.achievements.filter(inScope).sort((a, b) => a.year - b.year);
    const what = themed
      ? analysis.categoryIds.map(label).join(' / ')
      : analysis.statusFilter
        ? tpl(lang, analysis.statusFilter === 'future-scenario' ? 'future' : 'historical')
        : hasTopic
          ? contentTerms.join(' ')
          : '';
    if (items.length === 0) {
      outcome = 'insufficient';
      blocks.push({
        type: 'lead',
        text: analysis.yearRange
          ? tpl(lang, 'rangeNone', analysis.yearRange)
          : singleYear !== undefined
            ? `${tpl(lang, 'yearNone', { year: singleYear })}${what ? ` — ${what}` : ''}`
            : tpl(lang, 'categoryNone', { category: what }),
      });
    } else {
      const title = analysis.yearRange
        ? `${tpl(lang, 'rangeHeader', { ...analysis.yearRange, count: items.length })}${what ? ` — ${what}` : ''}`
        : singleYear !== undefined
          ? `${tpl(lang, 'yearHeader', { year: singleYear, count: items.length })}${what ? ` — ${what}` : ''}`
          : intent === 'timeline'
          ? tpl(lang, 'timelineHeader', { category: what || tpl(lang, 'historical'), count: items.length })
          : tpl(lang, 'categoryHeader', { category: what, count: items.length });
      composeList(intent === 'timeline' || analysis.yearRange ? 'timeline' : 'list', title, items, false);
      sugAbout(cited[0]);
      if (cited.length > 1) sugAbout(cited[cited.length - 1]);
      if (themed && intent !== 'timeline') suggestions.push(tpl(lang, 'sugTimeline', { category: label(analysis.categoryIds[0]!) }));
    }
  } else if (intent === 'recommend' || intent === 'find-exhibition') {
    isStructured = true;
    const topical = hasTopic && (band === 'strong' || band === 'moderate') ? evidence[0]?.achievement.exhibitionId : undefined;
    const exhibitionId = analysis.categoryIds[0] ?? (analysis.isDeictic && !hasTopic ? context.currentExhibitionId : undefined) ?? topical;
    if (analysis.wantsStart && !hasTopic) {
      // "Where should I start?": the first entries in time — of the room the visitor is in, or of
      // the whole museum. Chronological order is the only "beginning" the data really defines.
      const room = analysis.categoryIds[0] ?? context.currentExhibitionId;
      const inRoom = room ? inCategory([room]) : [];
      const pool = inRoom.length > 0 ? inRoom : knowledge.achievements.filter(inScope).sort((a, b) => a.year - b.year);
      const first = pool.slice(0, 3);
      if (first.length > 0) {
        const title = inRoom.length > 0 ? tpl(lang, 'startRoom', { category: label(room!) }) : tpl(lang, 'startMuseum', { year: first[0]!.year });
        composeList('list', title, first, true);
        const exhibition = knowledge.exhibitions.find((e) => e.id === (inRoom.length > 0 ? room : first[0]!.exhibitionId));
        if (exhibition?.route) navigation.push({ route: exhibition.route, label: tpl(lang, 'openExhibition', { category: label(exhibition.id) }) });
        sugAbout(first[0]);
      }
    } else if (exhibitionId) {
      const items = inCategory([exhibitionId]);
      const order = (a: MuseumAchievement) => {
        const position = evidence.findIndex((e) => e.achievement.id === a.id);
        return position < 0 ? 999 : position;
      };
      const ranked = hasTopic ? [...items].sort((a, b) => order(a) - order(b)) : items;
      const name = label(exhibitionId);
      composeList('list', tpl(lang, intent === 'find-exhibition' ? 'findExhibition' : 'recommendReason', { category: name }), ranked.slice(0, 4), true);
      const exhibition = knowledge.exhibitions.find((e) => e.id === exhibitionId);
      if (exhibition?.route) navigation.push({ route: exhibition.route, label: tpl(lang, 'openExhibition', { category: name }) });
      suggestions.push(tpl(lang, 'sugTimeline', { category: name }));
      sugAbout(cited[0]);
    } else {
      const from = anchor ?? get(conversation.focusId) ?? onScreen;
      const related = from ? from.relatedIds.map((id) => get(id)).filter((a): a is MuseumAchievement => Boolean(a)) : [];
      if (from && related.length > 0 && !hasTopic) {
        composeList('list', tpl(lang, 'recommendRelated', { title: pickText(from.title, lang) }), related.slice(0, 3), true);
      } else if (!hasTopic) {
        // Overview: one highlight per exhibition, computed from the data (nothing hardcoded).
        const picks = knowledge.exhibitions
          .map((ex) => ({ ex, items: inCategory([ex.id]) }))
          .filter((g) => g.items.length > 0)
          .sort((a, b) => b.items.length - a.items.length)
          .slice(0, 5);
        cited = picks.map((g) => g.items[Math.floor(g.items.length / 2)]!);
        blocks.push({
          type: 'list',
          title: tpl(lang, 'recommendHeader'),
          items: picks.map((g, i) => entryRef(cited[i]!, lang, tpl(lang, 'exhibitionLine', { category: label(g.ex.id), count: g.items.length }))),
        });
        for (const g of picks.slice(0, 2)) suggestions.push(tpl(lang, 'sugCategory', { category: label(g.ex.id) }));
      }
    }
    if (cited.length === 0) outcome = hasTopic ? 'insufficient' : 'out-of-scope';
  } else if (intent === 'compare') {
    const picks: MuseumAchievement[] = [];
    const add = (a: MuseumAchievement | undefined) => {
      if (a && !picks.some((p) => p.id === a.id)) picks.push(a);
    };
    if (analysis.comparesWithPrevious) {
      add(get(conversation.previousFocusId));
      add(get(conversation.focusId));
    }
    for (const segment of analysis.compareSegments) {
      const byYear = /^(?:19|20)\d{2}$/.test(segment) ? knowledge.achievements.find((a) => a.year === Number(segment)) : undefined;
      if (byYear) {
        add(byYear);
        continue;
      }
      const terms = segment.split(' ').filter((t) => t.length >= 2);
      const hit = index.search(segment, terms, undefined, {}, 3).find((h) => lexicalBand(h.score, h.coverage, h.matched, h.namedBy) !== 'none' && h.coverage >= 0.5);
      add(get(hit?.id));
    }
    if (picks.length < 2) for (const year of analysis.years) add(knowledge.achievements.find((a) => a.year === year));
    if (picks.length < 2) add(anchor ?? get(conversation.focusId) ?? onScreen);
    cited = picks.slice(0, 3).sort((a, b) => a.year - b.year);
    if (cited.length >= 2) {
      const first = cited[0]!;
      const last = cited[cited.length - 1]!;
      const notes = [
        first.category === last.category
          ? tpl(lang, 'compareSameTheme', { category: label(first.category) })
          : tpl(lang, 'compareDiffTheme', { a: label(first.category), b: label(last.category) }),
      ];
      if (last.year !== first.year) notes.push(tpl(lang, 'compareGap', { years: last.year - first.year }));
      if (first.status !== last.status) notes.push(tpl(lang, 'compareStatus'));
      blocks.push({ type: 'lead', text: tpl(lang, 'compareHeader') });
      blocks.push({
        type: 'comparison',
        columns: cited.map((c) => ({
          entry: entryRef(c, lang),
          category: label(c.category),
          summary: pickText(c.simpleDescription, lang),
          impact: pickText(c.socialImpact, lang) || undefined,
        })),
        rowLabels: { year: tpl(lang, 'rowYear'), nature: tpl(lang, 'rowNature'), theme: tpl(lang, 'rowTheme'), summary: tpl(lang, 'inBrief'), impact: tpl(lang, 'impact') },
        notes,
      });
      cited.slice(0, 2).forEach(sugAbout);
    } else if (cited.length === 1) {
      // Evidence exists for one side only: say so rather than inventing the other.
      outcome = 'partial';
      blocks.push({ type: 'note', tone: 'uncertain', text: tpl(lang, 'compareMissing') });
      blocks.push({ type: 'list', items: [entryRef(cited[0]!, lang, pickText(cited[0]!.simpleDescription, lang))] });
      sugAbout(cited[0]);
    }
  } else if (intent === 'example') {
    const from = get(conversation.focusId) ?? get(conversation.lastCitedIds[0]) ?? onScreen;
    const category = analysis.categoryIds[0] ?? from?.category ?? conversation.lastCategory;
    const shown = new Set([...conversation.shownIds, ...(from ? [from.id] : [])]);
    const pool = [
      ...(from ? from.relatedIds.map((id) => get(id)).filter((a): a is MuseumAchievement => Boolean(a) && a!.category === category) : []),
      ...(category ? inCategory([category]) : []),
    ];
    const next = pool.find((a) => !shown.has(a.id));
    if (next && category) {
      composeEntry(next, 'search', tpl(lang, 'anotherLead', { category: label(category) }));
    } else if (category) {
      outcome = 'insufficient';
      blocks.push({ type: 'lead', text: tpl(lang, 'noMoreExamples', { category: label(category) }) });
      suggestions.push(tpl(lang, 'sugRecommend'));
    }
  } else if (intent === 'navigate') {
    const target = anchor ?? (band === 'strong' || band === 'moderate' ? evidence[0]?.achievement : undefined);
    if (target) {
      singleTopic = true;
      cited = [target];
      const name = label(target.exhibitionId);
      blocks.push({ type: 'heading', entry: entryRef(target, lang) });
      blocks.push({ type: 'lead', text: tpl(lang, 'locate', { title: pickText(target.title, lang), category: name }) });
      const exhibition = knowledge.exhibitions.find((e) => e.id === target.exhibitionId);
      if (exhibition?.route) navigation.push({ route: exhibition.route, label: tpl(lang, 'openExhibition', { category: name }) });
      suggestions.push(tpl(lang, 'sugCategory', { category: name }), tpl(lang, 'sugSimpler'));
    }
  } else {
    const primary = anchor ?? (band !== 'none' ? evidence[0]?.achievement : undefined);
    if (primary) {
      const weak = !anchor && band === 'weak';
      const before = blocks.length;
      if (weak) blocks.push({ type: 'note', tone: 'uncertain', text: tpl(lang, 'weakLead') });
      composeEntry(primary, intent === 'unknown' ? 'search' : intent);
      if (weak) outcome = 'partial';
      // Validation: a "who / when / how many" question that the best entry cannot answer, on
      // evidence that is not strong, is not answered at all ("Who is the richest person?").
      if (intent === 'factual' && outcome === 'partial' && !anchor && band !== 'strong') {
        blocks.length = before;
        suggestions.length = 0;
        cited = [];
        singleTopic = false;
        outcome = 'supported';
      }
    }
  }

  /* ============================== Validate and finish ============================== */
  if (blocks.length === 0) {
    cited = [];
    singleTopic = false;
    // "Close" means at least two of the question's words, or one word that names the entry and
    // carries half of the question. One generic word in common is not close ("weather tomorrow").
    const near = keywordHits
      .filter((h) => h.score >= THRESHOLDS.LEXICAL_MIN_SCORE && h.coverage >= 0.34 && (h.matched >= 2 || (h.namedBy > 0 && h.coverage >= 0.5)))
      .slice(0, 2)
      .map((h) => get(h.id)!);
    if (hasTopic && near.length > 0) {
      // Something related exists, but not enough to answer: name it without asserting anything.
      outcome = 'insufficient';
      blocks.push({ type: 'lead', text: tpl(lang, 'insufficient') });
      blocks.push({ type: 'list', items: near.map((a) => entryRef(a, lang)) });
      near.forEach(sugAbout);
    } else {
      outcome = 'out-of-scope';
      const themes = knowledge.exhibitions.slice(0, 8).map((e) => label(e.id)).join(', ');
      blocks.push({ type: 'lead', text: tpl(lang, 'outOfScope', { from: era.min, to: era.max, themes }) });
    }
    band = 'none';
  }
  if (outcome === 'out-of-scope' || outcome === 'insufficient' || intent === 'greeting') {
    if (suggestions.length === 0) {
      sugAbout(knowledge.achievements[0]);
      const mid = knowledge.achievements[Math.floor(knowledge.achievements.length / 2)];
      if (mid) suggestions.push(tpl(lang, 'sugYear', { year: mid.year }));
    }
    suggestions.push(tpl(lang, 'sugRecommend'));
  }

  const sources = collectSources(cited);
  if (cited.length > 0) {
    if (cited.some((a) => a.status === 'future-scenario')) {
      const own = cited.length === 1 ? pickText(cited[0]!.scenarioNotice, lang) : '';
      blocks.push({ type: 'note', tone: 'future', text: own || tpl(lang, 'futureNotice') });
    }
    if (sources.length === 0) blocks.push({ type: 'note', tone: 'info', text: tpl(lang, 'noSources') });
    for (const ach of cited.slice(0, 3)) {
      navigation.push({ route: ach.route, label: tpl(lang, 'open', { title: pickText(ach.title, lang) }), achievementId: ach.id });
    }
  }
  if (lang === 'mey') blocks.push({ type: 'note', tone: 'info', text: tpl('mey', 'hassaniyaNote') });

  const t3 = now();
  const ms = (a: number, b: number) => Math.round((b - a) * 100) / 100;
  return {
    language: lang,
    intent,
    analysis,
    band,
    lexicalBand: lexBand,
    evidence,
    blocks,
    text: blocksToText(blocks, lang),
    outcome,
    cited,
    sources,
    navigation,
    suggestions: Array.from(new Set(suggestions)).slice(0, 3),
    isUncertain: outcome === 'partial' || outcome === 'insufficient' || outcome === 'out-of-scope',
    hassaniyaProvisional: lang === 'mey',
    isComplex: intent === 'compare' || intent === 'detail' || (intent === 'explain' && req.detailLevel === 'advanced'),
    isStructured,
    singleTopic,
    timings: { understandMs: ms(t0, t1), retrieveMs: ms(t1, t2), composeMs: ms(t2, t3) },
  };
}
