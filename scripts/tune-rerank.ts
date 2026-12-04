/**
 * Grid search of the reranking weights on the TUNING split only (never the held-out split).
 *   npx tsx scripts/tune-rerank.ts
 * Prints the best combinations; chosen values are then written by hand into eco/config.ts.
 */
import { readFileSync } from 'node:fs';
import { SAMPLE_ACHIEVEMENTS, SAMPLE_EXHIBITIONS } from '../src/demo/data/sampleMuseum';
import { adaptMuseumData } from '../src/modules/muse-ai/adapters/museumAdapter';
import { rerankWeights } from '../src/modules/muse-ai/core/engines/eco/config';
import { runEcoEngine } from '../src/modules/muse-ai/core/engines/eco/ecoEngine';
import { CategoryLexicon } from '../src/modules/muse-ai/core/nlp/categoryLexicon';
import { MuseumKeywordIndex } from '../src/modules/muse-ai/core/retrieval/keywordIndex';

interface Q { split: string; lang: 'fr' | 'en' | 'ar' | 'mey'; query: string; expectedIds: string[]; anyOf?: boolean; allOf?: boolean; context?: object }
const dataset = (JSON.parse(readFileSync('tests/benchmarks/benchmark-dataset.json', 'utf8')) as Q[]).filter((q) => q.split === 'tuning' && q.expectedIds.length > 0);
const knowledge = adaptMuseumData(SAMPLE_ACHIEVEMENTS, { exhibitions: SAMPLE_EXHIBITIONS });
const index = new MuseumKeywordIndex(knowledge.achievements);
const lexicon = new CategoryLexicon(knowledge);

function evaluate(): { top1: number; mrr: number } {
  let top1 = 0;
  let mrr = 0;
  for (const q of dataset) {
    const r = runEcoEngine({ query: q.query, language: q.lang, detailLevel: 'standard', knowledge, index, lexicon, context: q.context ?? {}, lastCitedIds: [] });
    const ranked = [...r.cited.map((c) => c.id), ...r.evidence.map((e) => e.achievement.id)].filter((id, i, a) => a.indexOf(id) === i);
    const positions = q.expectedIds.map((id) => ranked.indexOf(id)).filter((p) => p >= 0);
    const rank = positions.length ? (q.allOf ? Math.max(...positions) : Math.min(...positions)) + 1 : 0;
    if (rank === 1) top1 += 1;
    mrr += rank ? 1 / rank : 0;
  }
  return { top1, mrr: mrr / dataset.length };
}

const grid = { coverage: [0.8, 1.2, 1.6], title: [0.3, 0.6, 0.9], entity: [0.3, 0.5, 0.8], phrase: [0.25, 0.5], passage: [0.6, 1.0, 1.4], year: [0.6] };
const results: Array<{ weights: string; top1: number; mrr: number }> = [];
for (const coverage of grid.coverage)
  for (const title of grid.title)
    for (const entity of grid.entity)
      for (const phrase of grid.phrase)
        for (const passage of grid.passage) {
          Object.assign(rerankWeights, { coverage, title, entity, phrase, passage });
          const { top1, mrr } = evaluate();
          results.push({ weights: JSON.stringify({ coverage, title, entity, phrase, passage }), top1, mrr: Math.round(mrr * 1000) / 1000 });
        }
results.sort((a, b) => b.mrr - a.mrr || b.top1 - a.top1);
console.log(`tuning questions: ${dataset.length}`);
for (const r of results.slice(0, 8)) console.log(r.top1, r.mrr, r.weights);
console.log('…worst', results[results.length - 1]);
