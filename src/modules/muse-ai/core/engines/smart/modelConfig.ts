import type { LocalizedText, MuseumAchievement, SupportedLanguage } from '../../../types';

/**
 * Single source of truth for the semantic model. The build script (document embeddings)
 * and the browser worker (query embeddings) both read it, so they can never drift apart.
 */
export const SEMANTIC_MODEL = {
  modelId: 'Xenova/multilingual-e5-small',
  /** Pinned Hugging Face revision. */
  revision: '761b726dd34fb83930e26aab4e9ac3899aa1fa78',
  /** 8-bit quantized ONNX weights (onnx/model_quantized.onnx). */
  dtype: 'q8',
  dimensions: 384,
  /** E5 models require these prefixes. */
  queryPrefix: 'query: ',
  passagePrefix: 'passage: ',
  /** Measured file sizes on the Hub for this revision: model_quantized.onnx + tokenizer.json + configs. */
  downloadBytes: 118_308_185 + 17_082_730 + 658 + 443,
} as const;

/** Text embedded for one museum entry in one language. Kept short: E5-small truncates at 512 tokens. */
export function buildPassageText(
  ach: MuseumAchievement,
  lang: SupportedLanguage,
  pick: (text: LocalizedText | undefined, lang: SupportedLanguage) => string,
): string {
  const keywords = (ach.keywords[lang] ?? []).join(', ');
  return `${SEMANTIC_MODEL.passagePrefix}${pick(ach.title, lang)}. ${pick(ach.simpleDescription, lang)} ${pick(ach.description, lang)} ${keywords}`.trim();
}
