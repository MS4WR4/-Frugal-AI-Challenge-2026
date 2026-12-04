/* eslint-disable @typescript-eslint/no-explicit-any -- the engine under test is loaded dynamically (MUSE_SRC), so its types are not known here. */
/**
 * Reproducible benchmark of the Eco Engine (and optionally the Smart Engine).
 *
 *   npm run benchmark                                    # Eco
 *   MUSE_MODEL_PATH=/path/to/models npm run benchmark    # + Smart (model read from disk)
 *   MUSE_SMART=1 npm run benchmark                       # + Smart (model from the Hugging Face Hub)
 *   MUSE_SRC=/path/to/other/src MUSE_OUT=file.json npm run benchmark   # measure another version
 *
 * The runner only relies on `runEcoEngine(request)` and its result fields, so the same
 * methodology can be applied to an older copy of the source tree for before/after comparisons.
 * Quality figures for Smart are identical to the browser (same model file, vectors, fusion,
 * thresholds); its latency here is Node's ONNX runtime, not the browser.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { arch, cpus, platform, release, totalmem } from 'node:os';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const SRC = resolve(process.env.MUSE_SRC ?? 'src');
const OUT = process.env.MUSE_OUT ?? 'benchmarks/results.json';
const load = (path: string) => import(pathToFileURL(resolve(SRC, path)).href);
/** MUSE_ABLATE=stemming,expansion,rerank,passages switches pipeline stages off (ablation study). */
const ABLATE = (process.env.MUSE_ABLATE ?? '').split(',').map((s) => s.trim()).filter(Boolean);

interface BenchQuery {
  id: string;
  split: 'tuning' | 'holdout' | 'blind';
  lang: 'fr' | 'en' | 'ar' | 'mey';
  kind: string;
  query: string;
  expectedIds: string[];
  anyOf?: boolean;
  allOf?: boolean;
  expectedIntent?: string;
  context?: Record<string, unknown>;
  /** Entries cited by earlier answers, oldest first (conversation tests). */
  previous?: string[][];
  mustContain?: string[];
  mustNotCite?: string[];
  yearRange?: [number, number];
}

const COARSE: Record<string, string> = {
  search: 'answer', explain: 'answer', definition: 'answer', factual: 'answer', impact: 'answer', detail: 'answer',
  'follow-up': 'answer', example: 'answer',
  simplify: 'simplify', compare: 'compare', recommend: 'recommend',
  'find-exhibition': 'locate', navigate: 'locate', locate: 'locate',
  'by-year': 'list', 'by-category': 'list', timeline: 'list', list: 'list',
  greeting: 'greeting', help: 'greeting', unknown: 'none', 'out-of-scope': 'none', clarify: 'clarify',
};

const median = (v: number[]) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)] ?? 0;
const p95 = (v: number[]) => [...v].sort((a, b) => a - b)[Math.min(v.length - 1, Math.floor(v.length * 0.95))] ?? 0;
const round = (v: number, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
const ratio = (n: number, d: number) => (d ? `${n}/${d}` : null);

async function main(): Promise<void> {
  const { SAMPLE_ACHIEVEMENTS, SAMPLE_EXHIBITIONS } = await load('demo/data/sampleMuseum.ts');
  const { adaptMuseumData } = await load('modules/muse-ai/adapters/museumAdapter.ts');
  if (ABLATE.length) {
    const config = await load('modules/muse-ai/core/engines/eco/config.ts');
    for (const flag of ABLATE) config.ecoFeatures[flag] = false;
  }
  const eco = await load('modules/muse-ai/core/engines/eco/ecoEngine.ts');
  const { MuseumKeywordIndex } = await load('modules/muse-ai/core/retrieval/keywordIndex.ts');
  const { CategoryLexicon } = await load('modules/muse-ai/core/nlp/categoryLexicon.ts');
  const conversationModule = await load('modules/muse-ai/core/context/conversationState.ts').catch(() => null);

  const dataset = JSON.parse(readFileSync('tests/benchmarks/benchmark-dataset.json', 'utf8')) as BenchQuery[];
  const knowledge = adaptMuseumData(SAMPLE_ACHIEVEMENTS, { exhibitions: SAMPLE_EXHIBITIONS });
  const index = new MuseumKeywordIndex(knowledge.achievements);
  const lexicon = new CategoryLexicon(knowledge);
  const allText = new Map<string, string>();
  for (const a of knowledge.achievements) allText.set(a.id, JSON.stringify(a));

  const request = (q: BenchQuery, semantic?: unknown) => {
    const previous = q.previous ?? [];
    return {
      query: q.query,
      language: q.lang,
      detailLevel: 'standard',
      knowledge,
      index,
      lexicon,
      context: q.context ?? {},
      lastCitedIds: previous[previous.length - 1] ?? [],
      conversation: conversationModule?.conversationFromHistory?.(previous, knowledge),
      semantic,
    };
  };

  interface Row { q: BenchQuery; ms: number; cited: string[]; ranked: string[]; intent: string; text: string; uncertain: boolean; outcome?: string; sourcesOk: boolean; unsupportedNumbers: string[] }

  const evaluate = (q: BenchQuery, r: Record<string, any>, ms: number): Row => {
    const cited: string[] = r.cited.map((c: { id: string }) => c.id);
    const ranked = [...cited, ...r.evidence.map((e: any) => e.achievement.id)].filter((id, i, a) => a.indexOf(id) === i);
    const citedSources = new Set(r.cited.flatMap((c: any) => c.sources.map((s: any) => s.id)));
    const sourcesOk = r.sources.every((s: any) => citedSources.has(s.id));
    // Unsupported-claim proxy: every number in the answer must come from a cited entry or the question.
    const support = `${cited.map((id) => allText.get(id)).join(' ')} ${q.query} ${knowledge.achievements.length}`;
    const numbers: string[] = cited.length ? (r.text.match(/\d+(?:[.,]\d+)?/g) ?? []) : [];
    // Years of entries that the answer names explicitly (e.g. under "See also") are supported too.
    const named = knowledge.achievements.filter((a: any) => Object.values(a.title).some((t) => typeof t === 'string' && r.text.includes(t)));
    const namedYears = new Set<string>(named.map((a: any) => String(a.year)));
    const namedTitles = named.map((a: any) => Object.values(a.title).join(' ')).join(' ');
    // A count stated in a list header ("13 achievements") is derived from the list itself.
    const counts = new Set<string>([...(r.text.match(/\d+(?= (?:réussite|exploit|achievement|étape|milestone|إنجاز|محطة))/g) ?? []), ...(r.text.match(/(?<=عدد الإنجازات: )\d+/g) ?? [])] as string[]);
    const years = cited.map((id) => knowledge.byId.get(id).year as number);
    const span = years.length >= 2 ? String(Math.max(...years) - Math.min(...years)) : '';
    const unsupportedNumbers = numbers.filter(
      (n) => n.length >= 2 && n !== span && !namedYears.has(n) && !counts.has(n) && !namedTitles.includes(n) && !support.includes(n) && !support.includes(n.replace(',', '.')),
    );
    return { q, ms, cited, ranked, intent: COARSE[r.intent] ?? r.intent, text: r.text, uncertain: r.isUncertain, outcome: r.outcome, sourcesOk, unsupportedNumbers };
  };

  const summarize = (rows: Row[]) => {
    const part = (subset: Row[]) => {
      const answerable = subset.filter((r) => r.q.expectedIds.length > 0);
      const hit1 = (r: Row) =>
        r.q.allOf ? r.q.expectedIds.every((id) => r.cited.includes(id)) : r.q.anyOf ? r.q.expectedIds.includes(r.cited[0] ?? '') : r.cited[0] === r.q.expectedIds[0];
      const rank = (r: Row) => {
        const positions = r.q.expectedIds.map((id) => r.ranked.indexOf(id)).filter((p) => p >= 0);
        if (positions.length === 0) return 0;
        return (r.q.allOf ? Math.max(...positions) : Math.min(...positions)) + 1;
      };
      const none = subset.filter((r) => r.q.expectedIds.length === 0 && r.q.expectedIntent === 'none');
      // "none" (out of scope) is scored by abstention below, not as an intent.
      const intents = subset.filter((r) => r.q.expectedIntent && r.q.expectedIntent !== 'none');
      const evidence = subset.filter((r) => r.q.mustContain || r.q.mustNotCite || r.q.yearRange);
      const evidenceOk = (r: Row) =>
        (r.q.mustContain ?? []).every((s) => r.text.includes(s)) &&
        !(r.q.mustNotCite ?? []).some((id) => r.cited.includes(id)) &&
        (!r.q.yearRange || (r.cited.length > 0 && r.cited.every((id) => { const y = knowledge.byId.get(id).year; return y >= r.q.yearRange![0] && y <= r.q.yearRange![1]; })));
      const context = subset.filter((r) => r.q.kind === 'followup' || r.q.kind === 'contextual');
      const contextOk = (r: Row) => (r.q.expectedIds.length === 0 ? r.cited.length === 0 && r.outcome === 'clarification' : hit1(r));
      const answered = subset.filter((r) => r.cited.length > 0);
      return {
        questions: subset.length,
        top1: ratio(answerable.filter(hit1).length, answerable.length),
        recallAt5: ratio(answerable.filter((r) => rank(r) > 0 && rank(r) <= 5).length, answerable.length),
        mrr: answerable.length ? round(answerable.reduce((s, r) => s + (rank(r) ? 1 / rank(r) : 0), 0) / answerable.length, 3) : null,
        intentAccuracy: ratio(intents.filter((r) => r.intent === r.q.expectedIntent).length, intents.length),
        contextResolution: ratio(context.filter(contextOk).length, context.length),
        expectedEvidenceInAnswer: ratio(evidence.filter(evidenceOk).length, evidence.length),
        outOfScopeDeclined: ratio(none.filter((r) => r.cited.length === 0).length, none.length),
        sourcesBelongToCitedEntries: ratio(answered.filter((r) => r.sourcesOk).length, answered.length),
        answersWithUnsupportedNumbers: ratio(answered.filter((r) => r.unsupportedNumbers.length > 0).length, answered.length),
        hedgedAnswers: answered.filter((r) => r.uncertain).length,
      };
    };
    const byKind: Record<string, string | null> = {};
    for (const kind of new Set(rows.filter((r) => r.q.split === 'holdout').map((r) => r.q.kind))) {
      const subset = rows.filter((r) => r.q.split === 'holdout' && r.q.kind === kind);
      const s = part(subset);
      byKind[kind] = s.top1 ?? s.outOfScopeDeclined ?? s.intentAccuracy;
    }
    const answerableMisses = (split: string) => rows.filter((r) => r.q.split === split).filter((r) => {
      if (r.q.expectedIds.length === 0) return r.q.expectedIntent === 'none' ? r.cited.length > 0 : false;
      return r.q.allOf ? !r.q.expectedIds.every((id) => r.cited.includes(id)) : r.q.anyOf ? !r.q.expectedIds.includes(r.cited[0] ?? '') : r.cited[0] !== r.q.expectedIds[0];
    }).map((r) => r.q.id);
    return {
      all: part(rows),
      tuning: part(rows.filter((r) => r.q.split === 'tuning')),
      holdout: part(rows.filter((r) => r.q.split === 'holdout')),
      blind: part(rows.filter((r) => r.q.split === 'blind')),
      holdoutTop1ByKind: byKind,
      latencyMs: { median: round(median(rows.map((r) => r.ms))), p95: round(p95(rows.map((r) => r.ms))), max: round(Math.max(...rows.map((r) => r.ms))) },
      misses: { tuning: answerableMisses('tuning'), holdout: answerableMisses('holdout'), blind: answerableMisses('blind') },
    };
  };

  /* ---------- Eco ---------- */
  for (const q of dataset.slice(0, 10)) eco.runEcoEngine(request(q)); // warm-up
  const ecoRows = dataset.map((q) => {
    const start = performance.now();
    const r = eco.runEcoEngine(request(q));
    return evaluate(q, r, performance.now() - start);
  });

  /* ---------- Smart (optional) ---------- */
  let smart: unknown = 'not run (set MUSE_MODEL_PATH or MUSE_SMART=1)';
  if (process.env.MUSE_MODEL_PATH || process.env.MUSE_SMART) {
    const { env, pipeline } = await import('@huggingface/transformers');
    const { SEMANTIC_MODEL } = await load('modules/muse-ai/core/engines/smart/modelConfig.ts');
    const { rankBySimilarity } = await load('modules/muse-ai/core/retrieval/vectorMath.ts');
    if (process.env.MUSE_MODEL_PATH) {
      env.allowRemoteModels = false;
      env.localModelPath = process.env.MUSE_MODEL_PATH;
    }
    const manifest = JSON.parse(readFileSync('public/muse-ai/embeddings/embeddings-manifest.json', 'utf8'));
    if (manifest.knowledgeVersion !== knowledge.version) throw new Error('Embeddings are stale: run npm run generate:embeddings');
    const bin = readFileSync('public/muse-ai/embeddings/embeddings.bin');
    const embeddings = {
      dimensions: manifest.dimensions,
      rowDocumentIds: manifest.rowDocumentIds,
      vectors: new Float32Array(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength)),
      modelId: manifest.modelId, revision: manifest.revision, dtype: manifest.dtype, knowledgeVersion: manifest.knowledgeVersion,
    };
    const cold = performance.now();
    const extractor = await pipeline('feature-extraction', SEMANTIC_MODEL.modelId, {
      revision: process.env.MUSE_MODEL_PATH ? undefined : SEMANTIC_MODEL.revision,
      dtype: SEMANTIC_MODEL.dtype,
    });
    await extractor(`${SEMANTIC_MODEL.queryPrefix}warm-up`, { pooling: 'mean', normalize: true });
    const coldStartMs = Math.round(performance.now() - cold);
    const rows: Row[] = [];
    for (const q of dataset) {
      const start = performance.now();
      const output = await extractor(`${SEMANTIC_MODEL.queryPrefix}${q.query}`, { pooling: 'mean', normalize: true });
      const semantic = rankBySimilarity(Float32Array.from(output.data as Float32Array), embeddings, 10);
      rows.push(evaluate(q, eco.runEcoEngine(request(q, semantic)), performance.now() - start));
    }
    smart = { ...summarize(rows), runtime: 'onnxruntime-node (CPU)', modelId: manifest.modelId, coldStartMs };
  }

  const results = {
    generatedAt: new Date().toISOString(),
    source: SRC,
    environment: { cpu: cpus()[0]?.model ?? 'unknown', logicalCores: cpus().length, ramGB: round(totalmem() / 2 ** 30, 1), os: `${platform()} ${release()} (${arch()})`, node: process.version },
    knowledge: { version: knowledge.version, entries: knowledge.achievements.length, bytes: knowledge.bytes },
    dataset: { file: 'tests/benchmarks/benchmark-dataset.json', questions: dataset.length },
    eco: summarize(ecoRows),
    smart,
  };
  writeFileSync(OUT, `${JSON.stringify(results, null, 2)}\n`);
  console.log(JSON.stringify(results, null, 2));
  if (process.env.MUSE_DETAILS) {
    writeFileSync(process.env.MUSE_DETAILS, JSON.stringify(ecoRows.map((r) => ({ id: r.q.id, kind: r.q.kind, query: r.q.query, cited: r.cited, intent: r.intent, outcome: r.outcome, unsupported: r.unsupportedNumbers, text: r.text.slice(0, 400) })), null, 1));
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
