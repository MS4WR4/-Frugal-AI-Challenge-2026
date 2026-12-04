/// <reference lib="webworker" />
import { env, pipeline, type FeatureExtractionPipeline } from '@huggingface/transformers';

/**
 * Embedding worker: runs the multilingual E5 model with ONNX Runtime Web (WebAssembly, CPU)
 * off the main thread. No GPU required. Loaded lazily, only when the visitor installs or
 * uses the optional semantic pack.
 */
export interface WorkerInitConfig {
  modelId: string;
  revision: string;
  dtype: 'q8';
  queryPrefix: string;
  /** Cache Storage name for the model files and the WASM runtime. */
  cacheName: string;
  /** URL of the folder holding ort-wasm-simd-threaded.{mjs,wasm} (same origin, no CDN). */
  ortBaseUrl: string;
  /** Optional self-hosted model location; default is the Hugging Face Hub. */
  modelBaseUrl?: string;
}

type WorkerRequest =
  | { id: number; type: 'init'; config: WorkerInitConfig }
  | { id: number; type: 'embed'; text: string };

const scope = self as unknown as DedicatedWorkerGlobalScope;
let extractor: FeatureExtractionPipeline | null = null;
let loading: Promise<FeatureExtractionPipeline> | null = null;
let queryPrefix = 'query: ';

function load(config: WorkerInitConfig): Promise<FeatureExtractionPipeline> {
  if (extractor) return Promise.resolve(extractor);
  if (loading) return loading;

  queryPrefix = config.queryPrefix;
  env.allowLocalModels = false;
  env.allowRemoteModels = true;
  env.useBrowserCache = true;
  env.cacheKey = config.cacheName;
  if (config.modelBaseUrl) {
    env.remoteHost = config.modelBaseUrl.endsWith('/') ? config.modelBaseUrl : `${config.modelBaseUrl}/`;
    env.remotePathTemplate = '{model}/';
  }
  const wasm = env.backends.onnx.wasm;
  if (wasm) {
    // Self-hosted runtime: without this, ONNX Runtime Web is fetched from a third-party CDN.
    wasm.wasmPaths = {
      mjs: `${config.ortBaseUrl}ort-wasm-simd-threaded.mjs`,
      wasm: `${config.ortBaseUrl}ort-wasm-simd-threaded.wasm`,
    };
    // Multi-threading needs cross-origin isolation, which a host page rarely has.
    wasm.numThreads = scope.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
  }

  loading = pipeline('feature-extraction', config.modelId, {
    revision: config.modelBaseUrl ? undefined : config.revision,
    dtype: config.dtype,
    device: 'wasm',
    progress_callback: (info: unknown) => {
      const p = info as { status?: string; file?: string; loaded?: number; total?: number };
      if (p.status === 'progress' && typeof p.loaded === 'number' && typeof p.total === 'number') {
        scope.postMessage({ type: 'progress', file: p.file, loaded: p.loaded, total: p.total });
      }
    },
  })
    .then((pipe) => {
      extractor = pipe;
      return pipe;
    })
    .finally(() => {
      loading = null;
    });
  return loading;
}

scope.addEventListener('message', (event: MessageEvent<WorkerRequest>) => {
  const message = event.data;
  void (async () => {
    try {
      if (message.type === 'init') {
        const started = performance.now();
        await load(message.config);
        scope.postMessage({ id: message.id, type: 'ready', loadMs: Math.round(performance.now() - started) });
        return;
      }
      if (!extractor) throw new Error('Semantic model is not initialized');
      const output = await extractor(`${queryPrefix}${message.text}`, { pooling: 'mean', normalize: true });
      const vector = Float32Array.from(output.data as Float32Array);
      scope.postMessage({ id: message.id, type: 'embedded', vector }, [vector.buffer]);
    } catch (err) {
      scope.postMessage({
        id: message.id,
        type: 'error',
        error: err instanceof Error ? err.message : 'Semantic worker error',
      });
    }
  })();
});
