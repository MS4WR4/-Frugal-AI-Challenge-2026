import { describe, expect, it } from 'vitest';
import { emptyConversation, updateConversation, type ConversationState } from '../../src/modules/muse-ai/core/context/conversationState';
import { runEcoEngine, type EngineResult } from '../../src/modules/muse-ai/core/engines/eco/ecoEngine';
import { blocksToText } from '../../src/modules/muse-ai/core/engines/eco/compose';
import { dropRedundant, splitSentences } from '../../src/modules/muse-ai/core/engines/eco/passages';
import { ConceptExpander } from '../../src/modules/muse-ai/core/nlp/concepts';
import { normalizeForSearch, stemToken } from '../../src/modules/muse-ai/core/nlp/normalize';
import { analyzeQuery } from '../../src/modules/muse-ai/core/nlp/queryAnalysis';
import type { SupportedLanguage } from '../../src/modules/muse-ai/types';
import { buildEngine } from '../helpers/fixtures';

const { request, lexicon, knowledge } = buildEngine();
const SUGGESTION_SEEDS = ['What is CRISPR?', 'Compare CRISPR and AlphaFold', 'What happened between 2015 and 2018?', 'Recommend something about space', 'ما هو تلسكوب جيمس ويب؟', "Qu'est-ce que le télescope James Webb ?", 'Réussites en médecine'];
const analyze = (q: string, lang: SupportedLanguage = 'en') => analyzeQuery(q, lang, lexicon, { min: 2006, max: 2046 });

/** A small conversation driver: asks questions in order and carries the state like the provider. */
function conversation(language: SupportedLanguage = 'en') {
  let state: ConversationState = emptyConversation();
  return (query: string): EngineResult => {
    const r = runEcoEngine(request(query, language, { conversation: state, lastCitedIds: state.lastCitedIds }));
    state = updateConversation(state, {
      citedIds: r.cited.map((c) => c.id),
      category: r.cited[0]?.category,
      intent: r.intent,
      singleTopic: r.singleTopic,
    });
    return r;
  };
}

describe('Eco 2.0 — language processing', () => {
  it('stems plural and feminine forms in French and English', () => {
    expect(stemToken('vaccins')).toBe(stemToken('vaccin'));
    expect(stemToken('telescopes')).toBe(stemToken('telescope'));
    expect(stemToken('journaux')).toBe(stemToken('journal'));
    expect(stemToken('batteries')).toBe(stemToken('battery'));
  });
  it('strips Arabic articles, attached prepositions and the sound plural', () => {
    expect(stemToken('اللقاحات')).toBe(stemToken('لقاح'));
    expect(stemToken('بالطاقة')).toBe(stemToken('الطاقة'));
  });
  it('unifies Arabic letter variants and digits', () => {
    expect(normalizeForSearch('إنجازات ٢٠٢١')).toBe(normalizeForSearch('انجازات 2021'));
  });
  it('expands with weights: exact word > equivalent > related', () => {
    const expander = new ConceptExpander([]);
    const expansions = expander.expand('paludisme', { equivalent: 0.55, related: 0.25 }, 24);
    const malaria = expansions.find((e) => e.term === 'malaria');
    expect(malaria?.weight).toBe(0.55);
    expect(expansions.every((e) => e.weight < 1)).toBe(true);
    expect(expansions.length).toBeLessThanOrEqual(24);
  });
});

describe('Eco 2.0 — query understanding', () => {
  it('reads year ranges, decades and open ranges', () => {
    expect(analyze('What happened between 2015 and 2018?').yearRange).toEqual({ from: 2015, to: 2018 });
    expect(analyze('Que s’est-il passé depuis 2040 ?', 'fr').yearRange?.from).toBe(2040);
    expect(analyze('achievements of the 2010s').yearRange).toEqual({ from: 2010, to: 2019 });
  });
  it('recognises what kind of fact is asked for', () => {
    expect(analyze('When was the James Webb telescope launched?').questionType).toBe('when');
    expect(analyze('Who discovered CRISPR?').questionType).toBe('who');
    expect(analyze('Combien de pays ont signé ?', 'fr').questionType).toBe('how-many');
  });
  it('handles negation of "future"', () => {
    expect(analyze('Show me things that are not future scenarios').statusFilter).toBe('historical');
    expect(analyze('Show me the future scenarios').statusFilter).toBe('future-scenario');
  });
  it('detects references to earlier turns', () => {
    expect(analyze('Compare it with the previous one').comparesWithPrevious).toBe(true);
    expect(analyze('Give me another example').wantsAnother).toBe(true);
  });
});

describe('Eco 2.0 — conversation context', () => {
  it('follows "it" across turns', () => {
    const ask = conversation();
    expect(ask('What is CRISPR?').cited[0]?.id).toBe('ach-2012-crispr');
    const impact = ask('What is its impact?');
    expect(impact.cited[0]?.id).toBe('ach-2012-crispr');
    expect(impact.intent).toBe('impact');
    expect(ask('Explain it more simply').cited[0]?.id).toBe('ach-2012-crispr');
  });
  it('compares the current topic with the previous one', () => {
    const ask = conversation();
    ask('What is CRISPR?');
    ask('Tell me about AlphaFold');
    const r = ask('Compare it with the previous one');
    expect(r.intent).toBe('compare');
    expect(r.cited.map((c) => c.id).sort()).toEqual(['ach-2012-crispr', 'ach-2021-alphafold']);
    expect(r.blocks.some((b) => b.type === 'comparison')).toBe(true);
  });
  it('asks for a clarification instead of guessing after a list', () => {
    const ask = conversation();
    expect(ask('What happened between 2015 and 2018?').cited.length).toBeGreaterThan(1);
    const r = ask('What is its impact?');
    expect(r.outcome).toBe('clarification');
    expect(r.cited).toEqual([]);
    expect(r.suggestions.length).toBeGreaterThan(0);
  });
  it('proposes something new for "another example"', () => {
    const ask = conversation();
    const first = ask('Recommend something about space');
    const shown = new Set(first.cited.map((c) => c.id));
    const again = ask('Give me another example');
    expect(again.cited.length).toBeGreaterThan(0);
    expect(again.cited.some((c) => !shown.has(c.id))).toBe(true);
  });
  it('does not drag the previous topic into a new question', () => {
    const ask = conversation();
    ask('What is CRISPR?');
    expect(ask('Tell me about the James Webb telescope').cited[0]?.id).toBe('ach-2021-jwst');
  });
});

describe('Eco 2.0 — evidence and answers', () => {
  it('splits sentences without breaking decimals or abbreviations', () => {
    expect(splitSentences('It cost 1.5 billion. It flew in 2021.')).toEqual(['It cost 1.5 billion.', 'It flew in 2021.']);
  });
  it('removes near-duplicate sentences', () => {
    const kept = dropRedundant(['The telescope observes the early universe in infrared.', 'The telescope observes the early universe in infrared light.', 'It was launched in 2021.']);
    expect(kept).toHaveLength(2);
  });
  it('answers a "who" question with the sentence that names people', () => {
    const r = runEcoEngine(request('Who discovered CRISPR?', 'en'));
    expect(r.cited[0]?.id).toBe('ach-2012-crispr');
    expect(r.text).toMatch(/Doudna|Charpentier/);
  });
  it('builds a real comparison structure', () => {
    const r = runEcoEngine(request('Compare CRISPR and AlphaFold', 'en'));
    const block = r.blocks.find((b) => b.type === 'comparison');
    expect(block?.type === 'comparison' && block.columns.map((c) => c.entry.year)).toEqual([2012, 2021]);
  });
  it('builds a chronological timeline for a range', () => {
    const r = runEcoEngine(request('What happened between 2015 and 2018?', 'en'));
    const block = r.blocks.find((b) => b.type === 'timeline');
    const years = block?.type === 'timeline' ? block.items.map((i) => i.year) : [];
    expect(years.length).toBeGreaterThan(2);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect(years.every((y) => y >= 2015 && y <= 2018)).toBe(true);
  });
  it('keeps the plain text and the structured blocks identical in content', () => {
    const r = runEcoEngine(request('What is CRISPR?', 'en'));
    expect(r.text).toBe(blocksToText(r.blocks, 'en'));
  });
});

describe('Eco 2.0 — validation outcomes', () => {
  it.each([
    ['What is CRISPR?', 'supported'],
    ['mobile clinic 2032', 'partial'],
    ['Who is the richest person in the world?', 'out-of-scope'],
    ['Translate this sentence into German', 'out-of-scope'],
    ['What is the stock price of Apple?', 'out-of-scope'],
  ] as const)('%s -> %s', (query, outcome) => {
    const r = runEcoEngine(request(query, 'en'));
    expect(r.outcome).toBe(outcome);
    if (outcome === 'out-of-scope') {
      expect(r.cited).toEqual([]);
      expect(r.sources).toEqual([]);
    }
  });
  it('only cites sources that belong to the cited entries', () => {
    for (const query of ['What is CRISPR?', 'Compare CRISPR and AlphaFold', 'Recommend something about space']) {
      const r = runEcoEngine(request(query, 'en'));
      const allowed = new Set(r.cited.flatMap((c) => c.sources.map((s) => s.id)));
      expect(r.sources.every((s) => allowed.has(s.id))).toBe(true);
    }
  });
  it('labels imagined futures in the structure, not only in the prose', () => {
    const r = runEcoEngine(request('Tell me about the mobile genomic clinics', 'en'));
    expect(knowledge.byId.get(r.cited[0]!.id)!.status).toBe('future-scenario');
    expect(r.blocks.some((b) => b.type === 'note' && b.tone === 'future')).toBe(true);
  });
});

describe('Eco 2.0 — follow-up suggestions really work', () => {
  it.each(SUGGESTION_SEEDS)(
    'every suggestion after "%s" gets a grounded answer',
    (query) => {
      const language: SupportedLanguage = /[؀-ۿ]/.test(query) ? 'ar' : 'en';
      const first = runEcoEngine(request(query, language));
      expect(first.suggestions.length).toBeGreaterThan(0);
      const state = updateConversation(emptyConversation(), {
        citedIds: first.cited.map((c) => c.id),
        category: first.cited[0]?.category,
        intent: first.intent,
        singleTopic: first.singleTopic,
      });
      for (const suggestion of first.suggestions) {
        const next = runEcoEngine(request(suggestion, language, { conversation: state, lastCitedIds: state.lastCitedIds }));
        expect(next.cited.length, suggestion).toBeGreaterThan(0);
        expect(['supported', 'partial'], suggestion).toContain(next.outcome);
      }
    },
  );
});
