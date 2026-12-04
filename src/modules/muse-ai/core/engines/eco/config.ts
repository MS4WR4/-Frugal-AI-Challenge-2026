/**
 * Tunable parameters of the Eco Engine, in one place.
 * Values were tuned on the "tuning" split of tests/benchmarks/benchmark-dataset.json and then
 * checked on the held-out split (docs/ECO-ENGINE-UPGRADE.md reports both, with ablations).
 */
export const ECO_CONFIG = {
  /** Feature switches, used by the ablation benchmark. */
  features: { stemming: true, expansion: true, rerank: true, passages: true },
  /** BM25 field boosts (MiniSearch). */
  fieldBoost: { title: 4, entities: 3.2, keywords: 3, year: 2.5, category: 1.5, summary: 1.8, body: 1.1, notes: 0.9 },
  expansion: {
    /** Weight of a translated/abbreviated/synonymous term relative to an original word (1). */
    equivalentWeight: 0.55,
    /** Weight of a narrower term implied by a broad theme. */
    relatedWeight: 0.25,
    maxTerms: 24,
  },
  retrieval: { candidates: 12, rerankTop: 8 },
  /** Weights of the reranking signals (each signal is in 0..1). */
  rerank: { lexical: 1.0, coverage: 1.2, title: 0.6, entity: 0.5, phrase: 0.5, year: 0.6, category: 0.3, context: 0.25, passage: 1.0 },
} as const;

export type EcoFeatureFlags = { -readonly [K in keyof typeof ECO_CONFIG.features]: boolean };

/** Mutable copy of the feature switches (only the benchmark's ablation mode changes it). */
export const ecoFeatures: EcoFeatureFlags = { ...ECO_CONFIG.features };

/** Mutable copy of the reranking weights (only the tuning script changes it). */
export const rerankWeights: { -readonly [K in keyof typeof ECO_CONFIG.rerank]: number } = { ...ECO_CONFIG.rerank };
