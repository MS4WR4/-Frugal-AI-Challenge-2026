import type { DetailLevel, SupportedLanguage } from '../../types';

/** Request sent to the optional Gemini gateway. Only the question and entry ids leave the device. */
export interface CloudGenerateRequest {
  question: string;
  language: SupportedLanguage;
  detailLevel: DetailLevel;
  /** Ids of the museum entries retrieved locally; the server looks up their text itself. */
  achievementIds: string[];
}

export interface CloudGenerateResponse {
  answer: string;
  citedAchievementIds: string[];
}

export const CLOUD_LIMITS = {
  MAX_QUESTION_CHARS: 500,
  MAX_EVIDENCE_IDS: 4,
  MAX_ANSWER_CHARS: 2500,
} as const;

/** Validates an untrusted gateway response. Returns null when the shape is wrong. */
export function parseCloudResponse(raw: unknown, allowedIds: Set<string>): CloudGenerateResponse | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;
  if (typeof data.answer !== 'string') return null;
  const answer = data.answer.trim().slice(0, CLOUD_LIMITS.MAX_ANSWER_CHARS);
  if (!answer) return null;
  const cited = Array.isArray(data.citedAchievementIds)
    ? data.citedAchievementIds.filter((id): id is string => typeof id === 'string' && allowedIds.has(id))
    : [];
  return { answer, citedAchievementIds: Array.from(new Set(cited)) };
}
