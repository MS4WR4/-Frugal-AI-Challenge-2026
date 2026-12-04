/**
 * Precomputes document embeddings for the Smart Engine.
 *
 *   npm run generate:embeddings
 *
 * Reads the museum knowledge (default: the demo sample; pass a JSON file of HostMuseumRecord[]
 * as first argument for the real museum), embeds one passage per entry and per language with the
 * SAME model, revision, pooling and prefix scheme the browser uses for queries, and writes
 * public/muse-ai/embeddings/{embeddings.bin, embeddings-manifest.json}.
 *
 * Offline use: set MUSE_MODEL_PATH to a folder containing <modelId>/ (config, tokenizer, onnx/).
 */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { env, pipeline } from '@huggingface/transformers';
import { adaptMuseumData, pickText } from '../src/modules/muse-ai/adapters/museumAdapter';
import { SEMANTIC_MODEL, buildPassageText } from '../src/modules/muse-ai/core/engines/smart/modelConfig';
import { SUPPORTED_LANGUAGES, type HostMuseumRecord } from '../src/modules/muse-ai/types';

async function loadRecords(): Promise<HostMuseumRecord[]> {
  const file = process.argv[2];
  if (file) return JSON.parse(await readFile(resolve(file), 'utf8')) as HostMuseumRecord[];
  return (await import('../src/demo/data/sampleMuseum')).SAMPLE_ACHIEVEMENTS;
}

async function main(): Promise<void> {
  if (process.env.MUSE_MODEL_PATH) {
    env.allowRemoteModels = false;
    env.localModelPath = process.env.MUSE_MODEL_PATH;
  }
  const knowledge = adaptMuseumData(await loadRecords());
  const extractor = await pipeline('feature-extraction', SEMANTIC_MODEL.modelId, {
    revision: process.env.MUSE_MODEL_PATH ? undefined : SEMANTIC_MODEL.revision,
    dtype: SEMANTIC_MODEL.dtype,
  });

  const rows: Array<{ id: string; vector: Float32Array }> = [];
  for (const ach of knowledge.achievements) {
    const seen = new Set<string>();
    for (const lang of SUPPORTED_LANGUAGES) {
      // One row per language actually present; fallbacks would only duplicate vectors.
      if (!ach.title[lang] && !ach.description[lang]) continue;
      const passage = buildPassageText(ach, lang, pickText);
      if (seen.has(passage)) continue;
      seen.add(passage);
      const output = await extractor(passage, { pooling: 'mean', normalize: true });
      rows.push({ id: ach.id, vector: Float32Array.from(output.data as Float32Array) });
    }
  }

  const dims = SEMANTIC_MODEL.dimensions;
  const matrix = new Float32Array(rows.length * dims);
  rows.forEach((row, i) => {
    if (row.vector.length !== dims) throw new Error(`Unexpected dimension ${row.vector.length}`);
    matrix.set(row.vector, i * dims);
  });
  const bin = Buffer.from(matrix.buffer, matrix.byteOffset, matrix.byteLength);
  const dir = resolve(process.cwd(), 'public/muse-ai/embeddings');
  await mkdir(dir, { recursive: true });
  await writeFile(resolve(dir, 'embeddings.bin'), bin);
  const manifest = {
    modelId: SEMANTIC_MODEL.modelId,
    revision: SEMANTIC_MODEL.revision,
    dtype: SEMANTIC_MODEL.dtype,
    pooling: 'mean',
    normalized: true,
    prefixScheme: { query: SEMANTIC_MODEL.queryPrefix, passage: SEMANTIC_MODEL.passagePrefix },
    dimensions: dims,
    knowledgeVersion: knowledge.version,
    documentCount: knowledge.achievements.length,
    rowDocumentIds: rows.map((r) => r.id),
    byteLength: bin.byteLength,
    sha256: createHash('sha256').update(bin).digest('hex'),
    modelDownloadBytes: SEMANTIC_MODEL.downloadBytes,
    generatedAt: new Date().toISOString(),
  };
  await writeFile(resolve(dir, 'embeddings-manifest.json'), JSON.stringify(manifest, null, 2));
  console.log(
    `[embeddings] ${rows.length} rows for ${knowledge.achievements.length} entries, ${bin.byteLength} bytes, knowledge ${knowledge.version}`,
  );
}

main().catch((err) => {
  console.error('[embeddings] failed:', err);
  process.exit(1);
});
