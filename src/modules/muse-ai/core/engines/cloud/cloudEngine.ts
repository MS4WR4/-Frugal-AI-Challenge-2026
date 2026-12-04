import type { DetailLevel, MuseumAchievement, SupportedLanguage } from '../../../types';
import { CLOUD_LIMITS, parseCloudResponse, type CloudGenerateRequest } from '../../validation/cloudContract';

export interface CloudHealth {
  configured: boolean;
}

/** Asks the gateway whether cloud generation is configured. A failure simply means "no". */
export async function checkCloudHealth(endpoint: string, timeoutMs = 2500): Promise<CloudHealth> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${endpoint}/health`, { cache: 'no-store', signal: controller.signal });
    if (!response.ok) return { configured: false };
    const data = (await response.json()) as { cloudConfigured?: unknown };
    return { configured: data.cloudConfigured === true };
  } catch {
    return { configured: false };
  } finally {
    clearTimeout(timer);
  }
}

export interface CloudAnswer {
  text: string;
  cited: MuseumAchievement[];
}

const responseCache = new Map<string, CloudAnswer>();
const CACHE_LIMIT = 16;

/**
 * Optional connected enhancement: asks the gateway to rephrase/synthesise an answer from
 * museum entries that were ALREADY retrieved locally. The response is untrusted: it is
 * schema-checked, its citations are restricted to the entries we sent, and it is rendered
 * as plain text only.
 */
export async function runCloudEngine(params: {
  endpoint: string;
  question: string;
  language: SupportedLanguage;
  detailLevel: DetailLevel;
  evidence: MuseumAchievement[];
  timeoutMs?: number;
  signal?: AbortSignal;
}): Promise<CloudAnswer> {
  const evidence = params.evidence.slice(0, CLOUD_LIMITS.MAX_EVIDENCE_IDS);
  if (evidence.length === 0) throw new Error('No museum evidence to ground a cloud answer');
  const payload: CloudGenerateRequest = {
    question: params.question.slice(0, CLOUD_LIMITS.MAX_QUESTION_CHARS),
    language: params.language,
    detailLevel: params.detailLevel,
    achievementIds: evidence.map((a) => a.id),
  };
  const cacheKey = JSON.stringify(payload);
  const cached = responseCache.get(cacheKey);
  if (cached) return cached;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? 10_000);
  const onAbort = () => controller.abort();
  params.signal?.addEventListener('abort', onAbort, { once: true });
  try {
    const response = await fetch(`${params.endpoint}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Cloud gateway returned HTTP ${response.status}`);
    const allowed = new Set(payload.achievementIds);
    const parsed = parseCloudResponse(await response.json(), allowed);
    if (!parsed) throw new Error('Cloud gateway returned an invalid response');
    const cited = parsed.citedAchievementIds
      .map((id) => evidence.find((a) => a.id === id))
      .filter((a): a is MuseumAchievement => Boolean(a));
    const answer: CloudAnswer = { text: parsed.answer, cited: cited.length > 0 ? cited : evidence.slice(0, 1) };
    responseCache.set(cacheKey, answer);
    if (responseCache.size > CACHE_LIMIT) responseCache.delete(responseCache.keys().next().value as string);
    return answer;
  } finally {
    clearTimeout(timer);
    params.signal?.removeEventListener('abort', onAbort);
  }
}

export function clearCloudCache(): void {
  responseCache.clear();
}
