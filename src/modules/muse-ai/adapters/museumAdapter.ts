import { MUSEUM_DOMAINS } from '../types';
import type {
  AchievementStatus,
  HostMuseumRecord,
  LocalizedText,
  MuseumAchievement,
  MuseumDomainId,
  MuseumExhibition,
  MuseumKnowledge,
  MuseumSource,
  SupportedLanguage,
} from '../types';

const FALLBACK_CHAIN: Record<SupportedLanguage, SupportedLanguage[]> = {
  fr: ['fr', 'en', 'ar', 'mey'],
  en: ['en', 'fr', 'ar', 'mey'],
  ar: ['ar', 'fr', 'en', 'mey'],
  // Hassaniya content falls back to Arabic first.
  mey: ['mey', 'ar', 'fr', 'en'],
};

/** Returns the best available text for a language, following a fixed fallback chain. */
export function pickText(text: LocalizedText | undefined, lang: SupportedLanguage): string {
  if (!text) return '';
  for (const candidate of FALLBACK_CHAIN[lang]) {
    const value = text[candidate];
    if (value && value.trim()) return value;
  }
  return '';
}

/** True when the text had to fall back to another language. */
export function isFallbackText(text: LocalizedText | undefined, lang: SupportedLanguage): boolean {
  return !text?.[lang]?.trim();
}

export function isSafeHttpUrl(url: string | undefined): url is string {
  if (!url) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function cleanSources(sources: MuseumSource[] | undefined, recordId: string): MuseumSource[] {
  if (!Array.isArray(sources)) return [];
  return sources
    .filter((s) => s && typeof s.label === 'string' && s.label.trim().length > 0)
    .map((s, index) => ({
      ...s,
      id: s.id || `${recordId}-src-${index + 1}`,
      url: isSafeHttpUrl(s.url) ? s.url : undefined,
    }));
}

/** Small deterministic fingerprint (FNV-1a) used to version knowledge-dependent caches. */
export function fingerprint(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export interface MuseumAdapterOptions {
  exhibitions?: MuseumExhibition[];
  /** Last year considered historical. Default 2026. */
  historicalCutoffYear?: number;
  /** Category or exhibition id → official domain. A record's own `domain` wins. */
  domainMap?: Record<string, MuseumDomainId>;
}

const isDomain = (value: unknown): value is MuseumDomainId => MUSEUM_DOMAINS.includes(value as MuseumDomainId);

/**
 * MuseumAdapter: converts host museum records into the internal knowledge format.
 * Invalid records (no id, no title, no year) are skipped rather than crashing the host.
 */
export function adaptMuseumData(
  records: HostMuseumRecord[],
  options: MuseumAdapterOptions = {},
): MuseumKnowledge {
  const cutoff = options.historicalCutoffYear ?? 2026;
  const achievements: MuseumAchievement[] = [];
  const seen = new Set<string>();

  for (const record of Array.isArray(records) ? records : []) {
    if (!record || typeof record.id !== 'string' || !record.id || seen.has(record.id)) continue;
    if (!Number.isFinite(record.year)) continue;
    const hasTitle = Object.values(record.title ?? {}).some((v) => typeof v === 'string' && v.trim());
    if (!hasTitle) continue;
    seen.add(record.id);

    const category = String(record.category ?? 'general').toLowerCase().trim() || 'general';
    // A date after the cutoff can never be presented as history, whatever the record says.
    const status: AchievementStatus =
      record.year > cutoff ? 'future-scenario' : (record.status ?? 'historical');
    const description = record.description ?? record.simpleDescription ?? record.title;
    const simpleDescription = record.simpleDescription ?? description;

    achievements.push({
      id: record.id,
      title: record.title,
      description,
      simpleDescription,
      childDescription: record.childDescription ?? simpleDescription,
      advancedNotes: record.advancedNotes,
      socialImpact: record.socialImpact,
      year: record.year,
      category,
      exhibitionId: record.exhibitionId ?? category,
      status,
      scenarioNotice: record.scenarioNotice,
      keywords: record.keywords ?? {},
      sources: cleanSources(record.sources, record.id),
      relatedIds: Array.isArray(record.relatedIds) ? record.relatedIds : [],
      route: record.route ?? record.id,
      // Only authoritative metadata decides the domain: the record, then the host's map. Never the text.
      domain: isDomain(record.domain)
        ? record.domain
        : [options.domainMap?.[record.exhibitionId ?? ''], options.domainMap?.[category]].find(isDomain),
      location: record.location && typeof record.location === 'object' ? record.location : undefined,
    });
  }

  const byId = new Map(achievements.map((a) => [a.id, a]));
  for (const ach of achievements) {
    ach.relatedIds = ach.relatedIds.filter((id) => id !== ach.id && byId.has(id));
  }

  const declared = new Map((options.exhibitions ?? []).map((e) => [e.id, e]));
  const exhibitions: MuseumExhibition[] = [];
  for (const ach of achievements) {
    if (exhibitions.some((e) => e.id === ach.exhibitionId)) continue;
    const given = declared.get(ach.exhibitionId) ?? { id: ach.exhibitionId, title: {} };
    exhibitions.push({
      ...given,
      // A 3D museum may give a location and no URL: the id then serves as the route handed back.
      route: given.route ?? (given.location ? given.id : undefined),
      domain: isDomain(given.domain) ? given.domain : [options.domainMap?.[given.id]].find(isDomain),
    });
  }

  const serialized = JSON.stringify(achievements);
  const bytes =
    typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(serialized).byteLength
      : serialized.length;

  return {
    version: fingerprint(achievements.map((a) => `${a.id}:${a.year}`).join('|')),
    achievements,
    exhibitions,
    byId,
    bytes,
  };
}
