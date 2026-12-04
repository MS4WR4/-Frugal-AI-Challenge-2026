/**
 * Prepares generated assets (run automatically before `dev` and `build`):
 *  1. Copies the ONNX Runtime Web WASM runtime next to the app, so the Smart Engine never
 *     loads code from a third-party CDN.
 *  2. Writes api/_data/knowledge.json: the compact evidence the optional Gemini gateway is
 *     allowed to quote. Pass a JSON file of HostMuseumRecord[] to use the real museum data:
 *       npm run prepare:assets -- path/to/museum.json
 */
import { copyFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { adaptMuseumData } from '../src/modules/muse-ai/adapters/museumAdapter';
import type { HostMuseumRecord } from '../src/modules/muse-ai/types';

const require = createRequire(import.meta.url);
const root = process.cwd();

async function copyOrtRuntime(): Promise<void> {
  const transformersEntry = require.resolve('@huggingface/transformers');
  const ortEntry = createRequire(transformersEntry).resolve('onnxruntime-web');
  const dist = dirname(ortEntry);
  const target = resolve(root, 'public/muse-ai/ort');
  await mkdir(target, { recursive: true });
  for (const file of ['ort-wasm-simd-threaded.mjs', 'ort-wasm-simd-threaded.wasm']) {
    await copyFile(resolve(dist, file), resolve(target, file));
    console.log(`[assets] ort/${file} (${(await stat(resolve(target, file))).size} bytes)`);
  }
}

async function writeGatewayKnowledge(): Promise<void> {
  const file = process.argv[2];
  const records: HostMuseumRecord[] = file
    ? (JSON.parse(await readFile(resolve(file), 'utf8')) as HostMuseumRecord[])
    : (await import('../src/demo/data/sampleMuseum')).SAMPLE_ACHIEVEMENTS;
  const knowledge = adaptMuseumData(records);
  const compact = knowledge.achievements.map((a) => ({
    id: a.id,
    year: a.year,
    category: a.category,
    status: a.status,
    title: a.title,
    summary: a.simpleDescription,
    details: a.description,
    impact: a.socialImpact ?? {},
    sources: a.sources.map((s) => [s.label, s.organization, s.year].filter(Boolean).join(', ')),
  }));
  const target = resolve(root, 'api/_data/knowledge.json');
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, JSON.stringify({ version: knowledge.version, achievements: compact }));
  console.log(`[assets] api/_data/knowledge.json (${compact.length} entries, version ${knowledge.version})`);
}

await copyOrtRuntime();
await writeGatewayKnowledge();
