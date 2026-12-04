/**
 * Checks real reachability of this origin with a tiny uncached request.
 * `navigator.onLine` alone is not trusted: it stays true on captive portals and dead Wi-Fi.
 */
export async function probeConnectivity(probeUrl: string, timeoutMs = 2500): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  if (typeof fetch === 'undefined') return false;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const separator = probeUrl.includes('?') ? '&' : '?';
    const response = await fetch(`${probeUrl}${separator}muse-ping=${Date.now()}`, {
      method: 'HEAD',
      cache: 'no-store',
      signal: controller.signal,
    });
    return response.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}
