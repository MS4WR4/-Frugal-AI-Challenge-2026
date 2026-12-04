import type { EvidenceBand } from '../../types';

/**
 * Retrieval thresholds, calibrated on tests/benchmarks/benchmark-dataset.json
 * (see docs/BENCHMARKS.md). Scores are ranking signals, NOT probabilities:
 * they are only ever turned into a qualitative band (strong / moderate / weak / none).
 */
export const THRESHOLDS = {
  /**
   * Lexical scores are RELATIVE: 1 ≈ the score of an entry searched by its own title
   * (see MuseumKeywordIndex.referenceScore). Below MIN, a match is noise from common words.
   */
  LEXICAL_MIN_SCORE: 0.02,
  /** Relative score from which a match is considered solid. */
  LEXICAL_STRONG_SCORE: 0.08,
  /** A lone matching word that does not name the entry must score at least this much. */
  LEXICAL_SINGLE_WORD_SCORE: 0.5,
  /** Share of the question's content terms that must be found in the entry. */
  COVERAGE_STRONG: 0.6,
  COVERAGE_MODERATE: 0.4,
  /**
   * Semantic evidence. Absolute E5 cosine values are high even for unrelated text
   * (0.75–0.83 measured on off-topic questions), so a match must both score high AND
   * clearly stand out from the second-best entry (gap).
   */
  SEMANTIC_TOP_STRONG: 0.85,
  SEMANTIC_GAP_STRONG: 0.045,
  SEMANTIC_TOP_MODERATE: 0.84,
  SEMANTIC_GAP_MODERATE: 0.025,
  /** Above this score alone, the closest entry is shown with an explicit hedge. */
  SEMANTIC_TOP_WEAK: 0.835,
} as const;

/**
 * Qualitative band for a lexical match.
 * @param score relative lexical score (1 ≈ exact title match)
 * @param coverage rarity-weighted share of the question found in the entry (0..1)
 * @param matched number of content words found (an approximate match counts 0.6)
 * @param namedBy share of the question's own words that literally appear in the entry's title, keywords or names
 */
export function lexicalBand(score: number, coverage: number, matched: number, namedBy = 1): EvidenceBand {
  if (matched <= 0 || score < THRESHOLDS.LEXICAL_MIN_SCORE) return 'none';
  const solid = score >= THRESHOLDS.LEXICAL_STRONG_SCORE;
  if (matched < 1.5) {
    // A single matching word is only evidence when it is a distinctive one ("CRISPR", not "life").
    if (!solid) return 'none';
    // ...and it must either name the entry (title, keyword, proper name) or match about as well
    // as a title does. A generic word found somewhere in a text ("tomorrow") is not a topic.
    if (namedBy <= 0 && score < THRESHOLDS.LEXICAL_SINGLE_WORD_SCORE) return 'none';
    if (coverage >= THRESHOLDS.COVERAGE_STRONG) return 'strong';
    if (coverage >= THRESHOLDS.COVERAGE_MODERATE) return 'moderate';
    // One word among several: shown only as a hedged guess, and only when that word names the
    // entry itself (title, keyword or proper name); otherwise ignored ("pizza in Paris").
    return score >= 1 && namedBy > 0 ? 'weak' : 'none';
  }
  // Low-scoring matches on two approximate or common words are noise, not evidence.
  if (!solid) return coverage >= THRESHOLDS.COVERAGE_MODERATE && matched >= 2 ? 'weak' : 'none';
  if (coverage >= THRESHOLDS.COVERAGE_STRONG) return 'strong';
  return coverage >= 0.3 ? 'moderate' : 'weak';
}

export interface SemanticSignal {
  /** Cosine similarity of the best entry. */
  topScore: number;
  /** Difference between the best and second-best entries. */
  gap: number;
  /** (top - mean) / standard deviation across all entries (reported for diagnostics). */
  zScore: number;
}

export function semanticBand(signal: SemanticSignal | undefined): EvidenceBand {
  if (!signal) return 'none';
  const { topScore, gap } = signal;
  if (topScore >= THRESHOLDS.SEMANTIC_TOP_STRONG && gap >= THRESHOLDS.SEMANTIC_GAP_STRONG) return 'strong';
  if (topScore >= THRESHOLDS.SEMANTIC_TOP_MODERATE && gap >= THRESHOLDS.SEMANTIC_GAP_MODERATE) return 'moderate';
  if (topScore >= THRESHOLDS.SEMANTIC_TOP_WEAK) return 'weak';
  return 'none';
}

const ORDER: EvidenceBand[] = ['none', 'weak', 'moderate', 'strong'];

export function strongerBand(a: EvidenceBand, b: EvidenceBand): EvidenceBand {
  return ORDER.indexOf(a) >= ORDER.indexOf(b) ? a : b;
}
