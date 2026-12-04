import type { SupportedLanguage } from '../types';
import { ar } from './ar';
import { en } from './en';
import { fr, type TranslationKey } from './fr';
import { mey } from './mey';

const DICTIONARIES: Record<SupportedLanguage, Record<TranslationKey, string>> = { fr, en, ar, mey };

export const LANGUAGE_NAMES: Record<SupportedLanguage, string> = {
  fr: 'Français',
  en: 'English',
  ar: 'العربية',
  mey: 'الحسانية (تجريبي)',
};

export function isRtl(lang: SupportedLanguage): boolean {
  return lang === 'ar' || lang === 'mey';
}

/** BCP-47 tag for `lang` attributes and speech APIs. */
export function htmlLang(lang: SupportedLanguage): string {
  return lang === 'mey' ? 'ar-MR' : lang;
}

/** Tiny translator (no dependency). Missing keys fall back to French, then to the key itself. */
export function translate(lang: SupportedLanguage, key: string, vars?: Record<string, string | number>): string {
  const k = key as TranslationKey;
  const template = DICTIONARIES[lang][k] ?? fr[k] ?? key;
  return vars ? template.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? '')) : template;
}

/** Decimal units, written the way each language writes them (French: Mo, ko, o). */
const BYTE_UNITS: Record<SupportedLanguage, [string, string, string]> = {
  fr: ['Mo', 'ko', 'o'],
  en: ['MB', 'kB', 'B'],
  ar: ['م.ب', 'ك.ب', 'بايت'],
  mey: ['م.ب', 'ك.ب', 'بايت'],
};

export function formatBytes(bytes: number, lang: SupportedLanguage): string {
  const locale = htmlLang(lang);
  const [mega, kilo, unit] = BYTE_UNITS[lang];
  if (bytes >= 1_000_000) return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(bytes / 1_000_000)} ${mega}`;
  if (bytes >= 1_000) return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(bytes / 1_000)} ${kilo}`;
  return `${bytes} ${unit}`;
}
