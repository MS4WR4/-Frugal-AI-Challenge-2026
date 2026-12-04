import { describe, expect, it } from 'vitest';
import { lexicalBand, semanticBand, strongerBand } from '../../src/modules/muse-ai/core/retrieval/thresholds';
import { rankBySimilarity, type EmbeddingsIndex } from '../../src/modules/muse-ai/core/retrieval/vectorMath';
import { normalizeForSearch } from '../../src/modules/muse-ai/core/nlp/normalize';
import { buildEngine } from '../helpers/fixtures';

const { index } = buildEngine();
const search = (q: string) => {
  const norm = normalizeForSearch(q);
  return index.search(norm, norm.split(' '));
};

describe('local keyword search (MiniSearch)', () => {
  it('finds an entry by exact terms', () => {
    expect(search('télescope James Webb')[0]?.id).toBe('ach-2021-jwst');
  });
  it('tolerates spelling mistakes', () => {
    expect(search('telescop jame web')[0]?.id).toBe('ach-2021-jwst');
    const hit = search('crisper gene editting')[0];
    expect(hit?.id).toBe('ach-2012-crispr');
    expect(hit?.fuzzy).toBe(true);
  });
  it('matches word forms through light stemming', () => {
    expect(search('vaccins')[0]?.id).toBe(search('vaccin')[0]?.id);
    expect(search('black holes')[0]?.id).toBe(search('black hole')[0]?.id);
  });
  it('expands synonyms across languages', () => {
    expect(search('malaria vaccine')[0]?.id).toBe('ach-2021-malaria');
    expect(search('vaccin paludisme')[0]?.id).toBe('ach-2021-malaria');
  });
  it('searches Arabic content', () => {
    expect(search('تلسكوب جيمس ويب')[0]?.id).toBe('ach-2021-jwst');
  });
  it('filters by status', () => {
    const norm = normalizeForSearch('solaire');
    const hits = index.search(norm, [norm], { status: 'future-scenario' });
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((h) => h.id.match(/20(2[7-9]|3\d|4\d)/))).toBe(true);
  });
  it('reports how much of the question each entry covers', () => {
    expect(search('télescope James Webb')[0]?.coverage).toBe(1);
    // One word out of two: partial coverage, weighted by how rare each word is in the collection.
    const partial = search('pizza Paris')[0]!;
    expect(partial.coverage).toBeGreaterThan(0);
    expect(partial.coverage).toBeLessThan(0.6);
    expect(partial.matched).toBe(1);
  });
});

describe('evidence bands (qualitative, not probabilities)', () => {
  // lexicalBand(score, coverage, matched words, share of the question naming the entry)
  it('rejects noise and single stray words', () => {
    expect(lexicalBand(0.01, 1, 1)).toBe('none');
    expect(lexicalBand(0.1, 1, 1, 0)).toBe('none'); // "weather tomorrow": one generic word found in a text
    expect(lexicalBand(0.11, 1 / 3, 1, 0)).toBe('none'); // "pizza in Paris": one word out of three
    expect(lexicalBand(0.057, 0.5, 1.6, 0)).toBe('none'); // two approximate matches on common words
  });
  it('grades well-covered matches', () => {
    expect(lexicalBand(1.2, 1, 3)).toBe('strong');
    expect(lexicalBand(0.9, 1, 1, 1)).toBe('strong'); // one distinctive word that names the entry: "CRISPR"
    expect(lexicalBand(0.5, 0.45, 3)).toBe('moderate');
    expect(lexicalBand(0.05, 0.45, 2)).toBe('weak');
    expect(lexicalBand(1.5, 0.2, 1, 0.2)).toBe('weak'); // one naming word among many: a hedged guess
  });
  it('is relative to the collection, so it survives a knowledge base swap', () => {
    expect(index.referenceScore).toBeGreaterThan(0);
    const norm = normalizeForSearch('télescope James Webb');
    expect(index.search(norm, norm.split(' '))[0]!.score).toBeGreaterThan(0.08);
  });
  it('requires a semantic match to stand out, not just score high', () => {
    expect(semanticBand({ topScore: 0.83, gap: 0.0, zScore: 2 })).toBe('none');
    expect(semanticBand({ topScore: 0.86, gap: 0.01, zScore: 3 })).toBe('weak');
    expect(semanticBand({ topScore: 0.85, gap: 0.03, zScore: 3 })).toBe('moderate');
    expect(semanticBand({ topScore: 0.9, gap: 0.07, zScore: 4 })).toBe('strong');
    expect(semanticBand(undefined)).toBe('none');
  });
  it('combines bands by taking the stronger', () => {
    expect(strongerBand('weak', 'moderate')).toBe('moderate');
  });
});

describe('semantic similarity', () => {
  const idx: EmbeddingsIndex = {
    dimensions: 2,
    rowDocumentIds: ['a', 'a', 'b', 'c'],
    vectors: new Float32Array([1, 0, 0.8, 0.6, 0, 1, -1, 0]),
    modelId: 'test',
    revision: 'r',
    dtype: 'q8',
    knowledgeVersion: 'v',
  };
  it('ranks by cosine and keeps the best row per document', () => {
    const { hits, signal } = rankBySimilarity(new Float32Array([1, 0]), idx);
    expect(hits.map((h) => h.id)).toEqual(['a', 'b', 'c']);
    expect(hits[0]!.score).toBeCloseTo(1);
    expect(signal.gap).toBeCloseTo(1);
    expect(signal.zScore).toBeGreaterThan(1);
  });
});
