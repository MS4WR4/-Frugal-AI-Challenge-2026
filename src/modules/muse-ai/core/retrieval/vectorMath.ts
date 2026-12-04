import type { SemanticSignal } from './thresholds';

export interface EmbeddingsIndex {
  dimensions: number;
  /** One entry per row; several rows may point to the same document (one per language). */
  rowDocumentIds: string[];
  vectors: Float32Array;
  modelId: string;
  revision: string;
  dtype: string;
  knowledgeVersion: string;
}

/** Dot product of two L2-normalized vectors = cosine similarity. */
export function dotRow(query: Float32Array, matrix: Float32Array, row: number, dims: number): number {
  const offset = row * dims;
  let dot = 0;
  for (let i = 0; i < dims; i++) dot += query[i]! * matrix[offset + i]!;
  return dot;
}

export interface SemanticRanking {
  hits: Array<{ id: string; score: number }>;
  signal: SemanticSignal;
}

/** Ranks documents by their best-matching row and describes how much the top one stands out. */
export function rankBySimilarity(query: Float32Array, index: EmbeddingsIndex, topK = 10): SemanticRanking {
  const best = new Map<string, number>();
  for (let row = 0; row < index.rowDocumentIds.length; row++) {
    const id = index.rowDocumentIds[row]!;
    const score = dotRow(query, index.vectors, row, index.dimensions);
    const previous = best.get(id);
    if (previous === undefined || score > previous) best.set(id, score);
  }
  const hits = Array.from(best, ([id, score]) => ({ id, score })).sort((a, b) => b.score - a.score);
  const n = hits.length;
  if (n === 0) return { hits: [], signal: { topScore: 0, gap: 0, zScore: 0 } };
  const mean = hits.reduce((sum, h) => sum + h.score, 0) / n;
  const variance = hits.reduce((sum, h) => sum + (h.score - mean) ** 2, 0) / n;
  const std = Math.sqrt(variance) || 1e-6;
  return {
    hits: hits.slice(0, topK),
    signal: {
      topScore: hits[0]!.score,
      gap: n > 1 ? hits[0]!.score - hits[1]!.score : hits[0]!.score,
      zScore: (hits[0]!.score - mean) / std,
    },
  };
}

export async function sha256Hex(buffer: ArrayBuffer): Promise<string | null> {
  if (typeof crypto === 'undefined' || !crypto.subtle) return null;
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
