import type { SupportedLanguage } from '../../types';
import { normalizeArabicVariants, normalizeForSearch } from './normalize';

const HASSANIYA_MARKERS = [
  'شنهو',
  'شنو',
  'اشنهو',
  'اشنو',
  'امتى',
  'وين',
  'كفاش',
  'كيفت',
  'كيفاش',
  'لاباس',
  'هون',
  'هوني',
  'اشي',
  'بزاف',
  'زوين',
  'زين',
  'شوي',
  'علاه',
  'علاش',
  'ديال',
  'باش',
  'برك',
  'تلفون',
  'ضو',
  'ماشي',
  'عندو',
  'دارت',
  'شنقيط',
  'نواكشوط',
  'حسانية',
  'الحسانية',
  'طوبيس',
  'بلاصة',
  'دابا',
  'بكري',
  'شكون',
  'واش',
  'قراية',
  'مية',
];

const FRENCH_MARKERS = new Set([
  'et', 'que', 'qui', 'quoi', 'en', 'je', 'tu', 'il', 'elle', 'ou', 'ne', 'pas', 'plus', 'mon', 'ma', 'mes', 'son', 'sa',
  'ses', 'aime', 'voir', 'recommande', 'compare', 'entre', 'passe', 'annee', 'reussites', 'exposition', 'simplement',
  'bonjour', 'salut', 'merci', 'quelles', 'sur', 'nous', 'vous', 'c', 'qu', 'j', 'l', 'd', 's',
  'le',
  'la',
  'les',
  'des',
  'du',
  'de',
  'au',
  'aux',
  'un',
  'une',
  'est',
  'sont',
  'quel',
  'quelle',
  'quels',
  'quelles',
  'pourquoi',
  'comment',
  'parle',
  'moi',
  'musee',
  'decouverte',
  'decouvertes',
  'avancee',
  'reussite',
  'futur',
  'ici',
  'avec',
  'dans',
  'pour',
  'sur',
  'ce',
  'cette',
  'cet',
  'explique',
  'comparer',
  'visite',
  'telescope',
  'energie',
  'sante',
  'espace',
]);

const ENGLISH_MARKERS = new Set([
  'and', 'of', 'in', 'to', 'me', 'my', 'about', 'tell', 'did', 'does', 'do', 'can', 'you', 'it', 'its', 'i', 'like',
  'should', 'see', 'a', 'an', 'happened', 'year', 'between', 'recommend', 'exhibition', 'simply', 'hello', 'hi',
  'thanks', 'this', 'that', 'was', 'were', 'who', 'for', 'on', 'at', 'by',
  'the',
  'is',
  'are',
  'what',
  'when',
  'where',
  'which',
  'how',
  'why',
  'museum',
  'achievement',
  'future',
  'here',
  'with',
  'from',
  'explain',
  'compare',
  'tour',
  'show',
]);

export function detectQueryLanguage(
  query: string,
  fallback: SupportedLanguage,
): SupportedLanguage {
  const hasArabicScript = /[\u0600-\u06FF]/.test(query);
  if (hasArabicScript) {
    const normAr = normalizeArabicVariants(query);
    const hasMeyMarker = HASSANIYA_MARKERS.some((marker) =>
      normAr.includes(normalizeArabicVariants(marker)),
    );
    if (hasMeyMarker) return 'mey';
    return fallback === 'mey' ? 'mey' : 'ar';
  }

  const tokens = normalizeForSearch(query).split(' ').filter(Boolean);
  let frScore = /[éèêëàâçùûôîï]/i.test(query) ? 1.5 : 0;
  let enScore = 0;

  for (const token of tokens) {
    if (FRENCH_MARKERS.has(token)) frScore += 1;
    if (ENGLISH_MARKERS.has(token)) enScore += 1;
  }

  if (frScore > enScore) return 'fr';
  if (enScore > frScore) return 'en';
  return fallback;
}
