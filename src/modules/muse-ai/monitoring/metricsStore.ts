import type { EngineKind, FrugalityMetrics, Measured, RouteReason } from '../types';

export const unavailable = <T,>(): Measured<T> => ({ value: null, kind: 'unavailable' });
export const measured = <T,>(value: T): Measured<T> => ({ value, kind: 'measured' });
export const declared = <T,>(value: T): Measured<T> => ({ value, kind: 'declared' });

export function initialMetrics(knowledgeBytes: number): FrugalityMetrics {
  return {
    lastEngine: null,
    lastReason: null,
    lastLatencyMs: null,
    averageLatencyMs: null,
    queryCount: 0,
    engineCounts: { eco: 0, smart: 0, cloud: 0 },
    cloudRequestCount: 0,
    offlineQueryCount: 0,
    smartColdStartMs: null,
    knowledgeBytes,
    semanticPack: unavailable(),
    storageUsedBytes: unavailable(),
    networkTransferBytes: unavailable(),
    essentialBytes: unavailable(),
    jsHeapBytes: unavailable(),
  };
}

/** Pure reducer: folds one answered question into the session metrics. */
export function recordQuery(
  prev: FrugalityMetrics,
  entry: { engine: EngineKind; reason: RouteReason; latencyMs: number; offline: boolean; usedCloud: boolean },
): FrugalityMetrics {
  const queryCount = prev.queryCount + 1;
  const total = (prev.averageLatencyMs ?? 0) * prev.queryCount + entry.latencyMs;
  return {
    ...prev,
    lastEngine: entry.engine,
    lastReason: entry.reason,
    lastLatencyMs: entry.latencyMs,
    averageLatencyMs: Math.round((total / queryCount) * 10) / 10,
    queryCount,
    engineCounts: { ...prev.engineCounts, [entry.engine]: prev.engineCounts[entry.engine] + 1 },
    cloudRequestCount: prev.cloudRequestCount + (entry.usedCloud ? 1 : 0),
    offlineQueryCount: prev.offlineQueryCount + (entry.offline ? 1 : 0),
  };
}

/**
 * Size of the scripts and style sheets this page loaded from its own origin (decoded bytes, per
 * the Resource Timing API): what the essential guide weighs once loaded, whatever the cache did.
 * In a host application this includes the host's own code.
 */
export function measureEssentialBytes(): Measured<number> {
  if (typeof performance === 'undefined' || !performance.getEntriesByType || typeof location === 'undefined') return unavailable();
  let sum = 0;
  let seen = false;
  for (const entry of performance.getEntriesByType('resource') as PerformanceResourceTiming[]) {
    const kind = entry.initiatorType;
    if (!entry.name.startsWith(location.origin)) continue;
    if (!(kind === 'script' || kind === 'link' || kind === 'css') || !/\.(?:m?js|css)(?:$|\?)/.test(entry.name)) continue;
    if (typeof entry.decodedBodySize === 'number' && entry.decodedBodySize > 0) {
      seen = true;
      sum += entry.decodedBodySize;
    }
  }
  return seen ? measured(sum) : unavailable();
}

/** Bytes actually transferred over the network by this page, per the Resource Timing API. */
export function measureNetworkTransfer(): Measured<number> {
  if (typeof performance === 'undefined' || !performance.getEntriesByType) return unavailable();
  let sum = 0;
  let seen = false;
  const entries = [
    ...(performance.getEntriesByType('navigation') as PerformanceResourceTiming[]),
    ...(performance.getEntriesByType('resource') as PerformanceResourceTiming[]),
  ];
  for (const entry of entries) {
    if (typeof entry.transferSize === 'number') {
      seen = true;
      sum += entry.transferSize;
    }
  }
  // Cross-origin responses without Timing-Allow-Origin report 0, so this is a lower bound.
  return seen ? measured(sum) : unavailable();
}

/** Origin storage usage as estimated by the browser (Cache Storage + IndexedDB). */
export async function measureStorage(): Promise<Measured<number>> {
  try {
    const estimate = await navigator.storage?.estimate?.();
    return typeof estimate?.usage === 'number' ? measured(estimate.usage) : unavailable();
  } catch {
    return unavailable();
  }
}

/** JS heap of the page (Chromium only, excludes the worker and WASM memory). */
export function measureJsHeap(): Measured<number> {
  const memory = (performance as Performance & { memory?: { usedJSHeapSize?: number } }).memory;
  return typeof memory?.usedJSHeapSize === 'number' ? measured(memory.usedJSHeapSize) : unavailable();
}

/** `navigator.deviceMemory` (GB, Chromium only). Null when the browser does not expose it. */
export function readDeviceMemoryGB(): number | null {
  const value = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return typeof value === 'number' ? value : null;
}
