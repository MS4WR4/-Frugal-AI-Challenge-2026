import type { MuseumKnowledge } from '../../../types';
import type { WorkerInitConfig } from '../../../workers/embedding.worker';
import { rankBySimilarity, sha256Hex, type EmbeddingsIndex, type SemanticRanking } from '../../retrieval/vectorMath';
import { runEcoEngine, type EngineRequest, type EngineResult } from '../eco/ecoEngine';
import { SEMANTIC_MODEL } from './modelConfig';

export interface SmartEngineConfig {
  /** e.g. `/muse-ai/` — must end with a slash. */
  assetBaseUrl: string;
  /** Cache Storage prefix, e.g. `muse-ai`. */
  cacheNamespace: string;
  modelBaseUrl?: string;
}

export interface EmbeddingsManifest {
  modelId: string;
  revision: string;
  dtype: string;
  dimensions: number;
  knowledgeVersion: string;
  rowDocumentIds: string[];
  byteLength: number;
  sha256: string;
  modelDownloadBytes?: number;
}

export class SmartEngineError extends Error {
  constructor(
    public readonly code: 'incompatible-embeddings' | 'download-failed' | 'cancelled' | 'timeout' | 'worker',
    message: string,
  ) {
    super(message);
  }
}

interface Pending {
  resolve: (value: Record<string, unknown>) => void;
  reject: (reason: Error) => void;
}

const QUERY_CACHE_LIMIT = 32;
const INFERENCE_TIMEOUT_MS = 15_000;

/**
 * Smart Engine client: local semantic retrieval.
 * - Document embeddings are precomputed at build time (scripts/generate-embeddings.ts).
 * - Only the visitor's question is embedded in the browser, inside a Web Worker (WASM).
 * - Ranking is cosine similarity fused with the Eco Engine's lexical ranking.
 * One instance is shared by every mounted assistant (see MuseAIProvider).
 */
export class SmartEngineClient {
  private worker: Worker | null = null;
  private nextId = 1;
  private readonly pending = new Map<number, Pending>();
  private embeddings: EmbeddingsIndex | null = null;
  private manifest: EmbeddingsManifest | null = null;
  private ready = false;
  private initPromise: Promise<number> | null = null;
  private coldStartMs: number | null = null;
  private readonly queryCache = new Map<string, Float32Array>();
  onProgress: ((loaded: number, total: number) => void) | null = null;

  constructor(private readonly config: SmartEngineConfig) {}

  get semanticCacheName(): string {
    return `${this.config.cacheNamespace}-semantic`;
  }
  get modelCacheName(): string {
    return `${this.config.cacheNamespace}-model`;
  }
  isReady(): boolean {
    return this.ready && this.embeddings !== null;
  }
  getColdStartMs(): number | null {
    return this.coldStartMs;
  }
  getManifest(): EmbeddingsManifest | null {
    return this.manifest;
  }

  private async cachedFetch(url: string, allowNetwork: boolean): Promise<Response | null> {
    const cache = typeof caches !== 'undefined' ? await caches.open(this.semanticCacheName) : null;
    const hit = await cache?.match(url);
    if (hit) return hit;
    if (!allowNetwork) return null;
    const response = await fetch(url);
    if (!response.ok) throw new SmartEngineError('download-failed', `HTTP ${response.status} for ${url}`);
    await cache?.put(url, response.clone());
    return response;
  }

  /**
   * Loads the precomputed document embeddings and checks that they were built for the
   * knowledge base currently in use. Stale embeddings would silently rank the wrong
   * entries, so a mismatch disables the Smart Engine instead.
   */
  async loadEmbeddings(knowledge: MuseumKnowledge, allowNetwork = true): Promise<EmbeddingsIndex | null> {
    if (this.embeddings?.knowledgeVersion === knowledge.version) return this.embeddings;
    const base = `${this.config.assetBaseUrl}embeddings/`;
    const manifestRes = await this.cachedFetch(`${base}embeddings-manifest.json`, allowNetwork);
    if (!manifestRes) return null;
    const manifest = (await manifestRes.json()) as EmbeddingsManifest;
    const ids = new Set(manifest.rowDocumentIds);
    const sameContent =
      manifest.knowledgeVersion === knowledge.version &&
      knowledge.achievements.every((a) => ids.has(a.id)) &&
      manifest.modelId === SEMANTIC_MODEL.modelId &&
      manifest.revision === SEMANTIC_MODEL.revision &&
      manifest.dimensions === SEMANTIC_MODEL.dimensions;
    if (!sameContent) {
      await this.clearSemanticCache();
      throw new SmartEngineError(
        'incompatible-embeddings',
        'Precomputed embeddings do not match the current museum knowledge or model. Run "npm run generate:embeddings".',
      );
    }
    const binRes = await this.cachedFetch(`${base}embeddings.bin?v=${manifest.sha256.slice(0, 12)}`, allowNetwork);
    if (!binRes) return null;
    const buffer = await binRes.arrayBuffer();
    const digest = await sha256Hex(buffer);
    if (
      buffer.byteLength !== manifest.rowDocumentIds.length * manifest.dimensions * 4 ||
      (digest !== null && digest !== manifest.sha256)
    ) {
      await this.clearSemanticCache();
      throw new SmartEngineError('download-failed', 'Embeddings file is incomplete or corrupted.');
    }
    this.manifest = manifest;
    this.embeddings = {
      dimensions: manifest.dimensions,
      rowDocumentIds: manifest.rowDocumentIds,
      vectors: new Float32Array(buffer),
      modelId: manifest.modelId,
      revision: manifest.revision,
      dtype: manifest.dtype,
      knowledgeVersion: manifest.knowledgeVersion,
    };
    return this.embeddings;
  }

  private ensureWorker(): Worker {
    if (this.worker) return this.worker;
    const worker = new Worker(new URL('../../../workers/embedding.worker.ts', import.meta.url), {
      type: 'module',
    });
    worker.onmessage = (event: MessageEvent<Record<string, unknown>>) => {
      const data = event.data;
      if (data.type === 'progress') {
        this.onProgress?.(Number(data.loaded) || 0, Number(data.total) || 0);
        return;
      }
      const request = this.pending.get(Number(data.id));
      if (!request) return;
      this.pending.delete(Number(data.id));
      if (data.type === 'error') request.reject(new SmartEngineError('worker', String(data.error)));
      else request.resolve(data);
    };
    worker.onerror = (event) => this.failAll(new SmartEngineError('worker', event.message || 'Semantic worker crashed'));
    this.worker = worker;
    return worker;
  }

  private failAll(error: Error): void {
    for (const request of this.pending.values()) request.reject(error);
    this.pending.clear();
    this.ready = false;
    this.initPromise = null;
  }

  private send(payload: Record<string, unknown>, timeoutMs?: number): Promise<Record<string, unknown>> {
    const worker = this.ensureWorker();
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      const timer = timeoutMs
        ? setTimeout(() => {
            this.pending.delete(id);
            reject(new SmartEngineError('timeout', 'Semantic inference timed out'));
          }, timeoutMs)
        : null;
      this.pending.set(id, {
        resolve: (value) => {
          if (timer) clearTimeout(timer);
          resolve(value);
        },
        reject: (reason) => {
          if (timer) clearTimeout(timer);
          reject(reason);
        },
      });
      worker.postMessage({ ...payload, id });
    });
  }

  /** Downloads (first time) or restores (from cache) the model, then warms it up. */
  initialize(knowledge: MuseumKnowledge): Promise<number> {
    if (this.ready && this.coldStartMs !== null && this.embeddings?.knowledgeVersion === knowledge.version) {
      return Promise.resolve(this.coldStartMs);
    }
    if (this.initPromise) return this.initPromise;
    this.initPromise = (async () => {
      await this.loadEmbeddings(knowledge);
      const config: WorkerInitConfig = {
        modelId: SEMANTIC_MODEL.modelId,
        revision: SEMANTIC_MODEL.revision,
        dtype: SEMANTIC_MODEL.dtype,
        queryPrefix: SEMANTIC_MODEL.queryPrefix,
        cacheName: this.modelCacheName,
        ortBaseUrl: new URL(`${this.config.assetBaseUrl}ort/`, self.location.href).href,
        modelBaseUrl: this.config.modelBaseUrl
          ? new URL(this.config.modelBaseUrl, self.location.href).href
          : undefined,
      };
      const result = await this.send({ type: 'init', config });
      this.ready = true;
      this.coldStartMs = Number(result.loadMs) || 0;
      return this.coldStartMs;
    })().finally(() => {
      this.initPromise = null;
    });
    return this.initPromise;
  }

  /** Stops an in-flight download. Files already fetched stay cached and are reused on retry. */
  cancel(): void {
    this.worker?.terminate();
    this.worker = null;
    this.failAll(new SmartEngineError('cancelled', 'Installation cancelled'));
  }

  async clearSemanticCache(): Promise<void> {
    this.embeddings = null;
    this.manifest = null;
    if (typeof caches !== 'undefined') await caches.delete(this.semanticCacheName);
  }

  /** Removes the model, runtime and embeddings from this device. */
  async uninstall(): Promise<void> {
    this.worker?.terminate();
    this.worker = null;
    this.failAll(new SmartEngineError('cancelled', 'Semantic pack removed'));
    this.queryCache.clear();
    this.coldStartMs = null;
    await this.clearSemanticCache();
    if (typeof caches !== 'undefined') await caches.delete(this.modelCacheName);
  }

  private async embed(text: string): Promise<Float32Array> {
    const key = text.trim().toLowerCase();
    const cached = this.queryCache.get(key);
    if (cached) return cached;
    const result = await this.send({ type: 'embed', text }, INFERENCE_TIMEOUT_MS);
    const vector = result.vector as Float32Array;
    this.queryCache.set(key, vector);
    if (this.queryCache.size > QUERY_CACHE_LIMIT) {
      this.queryCache.delete(this.queryCache.keys().next().value as string);
    }
    return vector;
  }

  async rank(query: string, knowledge: MuseumKnowledge): Promise<SemanticRanking> {
    await this.initialize(knowledge);
    const vector = await this.embed(query);
    return rankBySimilarity(vector, this.embeddings!, 10);
  }

  /** Full Smart answer: semantic ranking fused with lexical retrieval, composed locally. */
  async query(request: EngineRequest): Promise<EngineResult & { semantic: SemanticRanking }> {
    const semantic = await this.rank(request.query, request.knowledge);
    return { ...runEcoEngine({ ...request, semantic }), semantic };
  }
}
