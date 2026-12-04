import type { OfflineReadiness } from '../types';

async function inAnyCache(url: string): Promise<boolean> {
  try {
    return Boolean(await caches.match(url, { ignoreSearch: true }));
  } catch {
    return false;
  }
}

/**
 * True only if a reload without network would actually work: a Service Worker controls the
 * page, and the page document plus every same-origin script and stylesheet it uses are in
 * Cache Storage. The module does not own the Service Worker (the host does); it only verifies.
 */
export async function isAppShellCached(): Promise<boolean> {
  if (typeof navigator === 'undefined' || typeof caches === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  if (!navigator.serviceWorker?.controller) return false;

  const origin = window.location.origin;
  const documentCached =
    (await inAnyCache(window.location.href)) ||
    (await inAnyCache(new URL('index.html', document.baseURI).href)) ||
    (await inAnyCache(`${origin}/index.html`));
  if (!documentCached) return false;

  const assets = [
    ...Array.from(document.scripts, (s) => s.src),
    ...Array.from(document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'), (l) => l.href),
  ].filter((url) => url && url.startsWith(origin));
  for (const url of assets) {
    if (!(await inAnyCache(url))) return false;
  }
  return true;
}

export interface SemanticCacheReport {
  complete: boolean;
  /** Total size of the cached model, runtime and embeddings, measured from the stored responses. */
  bytes: number;
}

/** Inspects the module's own caches: are the model, WASM runtime and embeddings all stored? */
export async function inspectSemanticCaches(modelCache: string, semanticCache: string): Promise<SemanticCacheReport> {
  if (typeof caches === 'undefined') return { complete: false, bytes: 0 };
  let bytes = 0;
  let hasModel = false;
  let hasTokenizer = false;
  let hasWasm = false;
  let hasEmbeddings = false;
  try {
    for (const name of [modelCache, semanticCache]) {
      if (!(await caches.has(name))) continue;
      const cache = await caches.open(name);
      for (const request of await cache.keys()) {
        const response = await cache.match(request);
        if (!response) continue;
        const declared = Number(response.headers.get('content-length'));
        const size = Number.isFinite(declared) && declared > 0 ? declared : (await response.blob()).size;
        bytes += size;
        const url = request.url;
        if (url.includes('.onnx')) hasModel = size > 1_000_000;
        if (url.includes('tokenizer.json')) hasTokenizer = true;
        if (url.includes('.wasm')) hasWasm = true;
        if (url.includes('embeddings.bin')) hasEmbeddings = true;
      }
    }
  } catch {
    return { complete: false, bytes };
  }
  return { complete: hasModel && hasTokenizer && hasWasm && hasEmbeddings, bytes };
}

export async function computeReadiness(modelCache: string, semanticCache: string): Promise<{
  readiness: OfflineReadiness;
  semantic: SemanticCacheReport;
}> {
  const [shell, semantic] = await Promise.all([
    isAppShellCached(),
    inspectSemanticCaches(modelCache, semanticCache),
  ]);
  const readiness: OfflineReadiness = !shell ? 'session-only' : semantic.complete ? 'ready-semantic' : 'ready';
  return { readiness, semantic };
}
