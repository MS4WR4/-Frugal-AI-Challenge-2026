const ARABIC_DIACRITICS = /[ً-ٰٟۖ-ۭ]/g;
const LATIN_DIACRITICS = /[̀-ͯ]/g;
// Hyphens split words too ("explique-le", "hors-ligne", "CRISPR-Cas9").
const PUNCTUATION = /[^\p{L}\p{N}\s]/gu;
const ARABIC_SCRIPT = /[؀-ۿ]/;

export function stripArabicDiacritics(text: string): string {
  return text.replace(ARABIC_DIACRITICS, '');
}

/** Folds Arabic spelling variants that visitors type interchangeably. */
export function normalizeArabicVariants(text: string): string {
  return stripArabicDiacritics(text)
    .replace(/[آأإٱ]/g, 'ا') // آ أ إ ٱ -> ا
    .replace(/ى/g, 'ي') // ى -> ي
    .replace(/ة/g, 'ه') // ة -> ه
    .replace(/ؤ/g, 'و') // ؤ -> و
    .replace(/ئ/g, 'ي') // ئ -> ي
    .replace(/ک/g, 'ك') // ک -> ك (Persian keyboard)
    .replace(/ی/g, 'ي') // ی -> ي
    .replace(/ـ/g, '') // tatweel
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)); // ٠-٩ -> 0-9
}

export function normalizeFrenchElisions(text: string): string {
  return text.replace(/\b(l|d|qu|s|n|m|t|c|j)['’]/gi, '$1 ');
}

const normalizeCache = new Map<string, string>();
const CACHE_LIMIT = 4000;

/**
 * Canonical search form: Unicode-compatibility folding, lower case, no Latin accents, unified
 * Arabic letters, punctuation as spaces. Digits, negations and every word are preserved.
 * Results are memoised (bounded) because the same field texts are normalised repeatedly.
 */
export function normalizeForSearch(text: string): string {
  if (!text) return '';
  const cached = normalizeCache.get(text);
  if (cached !== undefined) return cached;
  const result = normalizeFrenchElisions(normalizeArabicVariants(text.normalize('NFKC')))
    .normalize('NFD')
    .replace(LATIN_DIACRITICS, '')
    .toLowerCase()
    .replace(PUNCTUATION, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (text.length <= 400) {
    if (normalizeCache.size >= CACHE_LIMIT) normalizeCache.clear();
    normalizeCache.set(text, result);
  }
  return result;
}

export function tokenizeNormalized(text: string): string[] {
  const norm = normalizeForSearch(text);
  if (!norm) return [];
  return norm.split(' ').filter((token) => token.length >= 2 || /^\d+$/.test(token));
}

const ARABIC_PREFIXES = ['وال', 'بال', 'كال', 'فال', 'لل', 'ال'];

/**
 * Light, conservative stemming applied identically to indexed text and to questions, so that
 * singular/plural and a few inflections meet ("vaccines" = "vaccin", "médicaux" = "médical",
 * "اللقاحات" = "لقاح"). It is NOT a linguistic stemmer: short words, numbers and acronyms
 * are left alone, and nothing is removed from the visitor's original text.
 */
export function stemToken(token: string): string {
  if (token.length <= 3 || /\d/.test(token)) return token;
  if (ARABIC_SCRIPT.test(token)) {
    let stem = token;
    for (const prefix of ARABIC_PREFIXES) {
      if (stem.startsWith(prefix) && stem.length - prefix.length >= 3) {
        stem = stem.slice(prefix.length);
        break;
      }
    }
    if (stem.endsWith('ات') && stem.length >= 5) stem = stem.slice(0, -2);
    return stem;
  }
  let stem = token;
  if (stem.length > 5 && stem.endsWith('aux')) stem = `${stem.slice(0, -3)}al`;
  else if (stem.length > 5 && stem.endsWith('ies')) stem = `${stem.slice(0, -3)}y`;
  else if (stem.length > 4 && (stem.endsWith('s') || stem.endsWith('x')) && !stem.endsWith('ss')) stem = stem.slice(0, -1);
  if (stem.length > 4 && stem.endsWith('e')) stem = stem.slice(0, -1);
  return stem;
}

/** Normalised, stemmed tokens of a text (used for sentence-level matching). */
export function stemmedTokens(text: string): string[] {
  return tokenizeNormalized(text).map(stemToken);
}
