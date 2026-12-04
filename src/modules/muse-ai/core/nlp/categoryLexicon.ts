import type { MuseumKnowledge, SupportedLanguage } from '../../types';
import { normalizeForSearch } from './normalize';

interface CategoryVocabulary {
  labels: Record<SupportedLanguage, string>;
  terms: string[];
}

/**
 * Generic multilingual names for common museum themes. Used to label categories and to
 * recognise "achievements in <theme>" questions. Unknown categories still work: their own
 * identifier and the host-provided exhibition titles are used instead.
 */
const BUILT_IN: Record<string, CategoryVocabulary> = {
  medicine: {
    labels: { fr: 'Médecine', en: 'Medicine', ar: 'الطب', mey: 'الطب' },
    terms: ['medecine', 'medical', 'medicale', 'medicales', 'medicaux', 'sante', 'medicine', 'health', 'الطب', 'طب', 'طبي', 'الصحه', 'صحه', 'الدوا'],
  },
  ai: {
    labels: { fr: 'Intelligence artificielle', en: 'Artificial intelligence', ar: 'الذكاء الاصطناعي', mey: 'الذكاء الاصطناعي' },
    terms: ['ia', 'intelligence artificielle', 'artificial intelligence', 'الذكاء الاصطناعي', 'ذكاء اصطناعي'],
  },
  science: {
    labels: { fr: 'Sciences', en: 'Science', ar: 'العلوم', mey: 'العلوم' },
    terms: ['science', 'sciences', 'scientifique', 'scientifiques', 'physique', 'physics', 'scientific', 'العلوم', 'علوم', 'الفيزياء'],
  },
  technology: {
    labels: { fr: 'Technologie', en: 'Technology', ar: 'التكنولوجيا', mey: 'التكنولوجيا' },
    terms: ['technologie', 'technologies', 'technologique', 'numerique', 'informatique', 'technology', 'tech', 'computing', 'digital', 'التكنولوجيا', 'تكنولوجيا', 'التقنيه', 'تقنيه'],
  },
  environment: {
    labels: { fr: 'Environnement', en: 'Environment', ar: 'البيئة', mey: 'البيئة' },
    terms: ['environnement', 'environnemental', 'ecologie', 'ecologique', 'nature', 'environment', 'environmental', 'ecology', 'البيئه', 'بيئه', 'بيئي'],
  },
  space: {
    labels: { fr: 'Espace', en: 'Space', ar: 'الفضاء', mey: 'الفضا' },
    terms: ['espace', 'spatial', 'spatiale', 'spatiales', 'astronomie', 'space', 'astronomy', 'الفضاء', 'فضاء', 'الفضا', 'فضا', 'الفلك'],
  },
  education: {
    labels: { fr: 'Éducation', en: 'Education', ar: 'التعليم', mey: 'القراية' },
    terms: ['education', 'educatif', 'educative', 'enseignement', 'apprentissage', 'learning', 'التعليم', 'تعليم', 'القرايه', 'قرايه'],
  },
  'human-rights': {
    labels: { fr: 'Droits humains', en: 'Human rights', ar: 'حقوق الإنسان', mey: 'حقوق الإنسان' },
    terms: ['droits humains', 'droits de l homme', 'droits', 'human rights', 'rights', 'حقوق الانسان', 'حقوق'],
  },
  culture: {
    labels: { fr: 'Culture', en: 'Culture', ar: 'الثقافة', mey: 'الثقافة' },
    terms: ['culture', 'culturel', 'culturelle', 'cultural', 'الثقافه', 'ثقافه', 'ثقافي'],
  },
  energy: {
    labels: { fr: 'Énergie', en: 'Energy', ar: 'الطاقة', mey: 'الطاقة' },
    terms: ['energie', 'energies', 'energetique', 'energy', 'الطاقه', 'طاقه'],
  },
  transportation: {
    labels: { fr: 'Transports', en: 'Transportation', ar: 'النقل', mey: 'النقل' },
    terms: ['transport', 'transports', 'mobilite', 'transportation', 'mobility', 'النقل', 'نقل'],
  },
  cooperation: {
    labels: { fr: 'Coopération', en: 'Cooperation', ar: 'التعاون', mey: 'التعاون' },
    terms: ['cooperation', 'cooperatif', 'internationale', 'التعاون', 'تعاون'],
  },
  society: {
    labels: { fr: 'Société', en: 'Society', ar: 'المجتمع', mey: 'المجتمع' },
    terms: ['societe', 'social', 'sociale', 'society', 'المجتمع', 'مجتمع'],
  },
};

function prettify(id: string): string {
  const text = id.replace(/[-_]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export class CategoryLexicon {
  /** normalized term -> exhibition/category id */
  private readonly terms: Array<{ term: string; id: string }> = [];
  private readonly labels = new Map<string, Partial<Record<SupportedLanguage, string>>>();

  constructor(knowledge: MuseumKnowledge) {
    const ids = new Set<string>();
    for (const ach of knowledge.achievements) {
      ids.add(ach.category);
      ids.add(ach.exhibitionId);
    }
    const add = (term: string, id: string) => {
      const norm = normalizeForSearch(term);
      // 'ai' is skipped: French "j'ai" normalizes to the same token.
      if (norm && norm !== 'ai' && !this.terms.some((t) => t.term === norm && t.id === id)) {
        this.terms.push({ term: norm, id });
      }
    };
    for (const id of ids) {
      add(id.replace(/[-_]+/g, ' '), id);
      const builtIn = BUILT_IN[id];
      if (builtIn) {
        this.labels.set(id, builtIn.labels);
        for (const term of builtIn.terms) add(term, id);
      }
    }
    for (const exhibition of knowledge.exhibitions) {
      const titles = Object.entries(exhibition.title ?? {}) as Array<[SupportedLanguage, string]>;
      if (titles.length > 0) {
        this.labels.set(exhibition.id, { ...this.labels.get(exhibition.id), ...exhibition.title });
        for (const [, title] of titles) add(title, exhibition.id);
      }
    }
    // Longest terms first so "droits humains" wins over "droits".
    this.terms.sort((a, b) => b.term.length - a.term.length);
  }

  label(id: string, lang: SupportedLanguage): string {
    const labels = this.labels.get(id);
    return (
      labels?.[lang] ??
      (lang === 'mey' ? labels?.ar : undefined) ??
      labels?.fr ??
      labels?.en ??
      prettify(id)
    );
  }

  /** Finds category ids mentioned in a normalized query, plus the words they consumed. */
  match(normalizedQuery: string): { ids: string[]; consumed: Set<string> } {
    const padded = ` ${normalizedQuery} `;
    const ids: string[] = [];
    const consumed = new Set<string>();
    for (const { term, id } of this.terms) {
      if (padded.includes(` ${term} `)) {
        if (!ids.includes(id)) ids.push(id);
        for (const word of term.split(' ')) consumed.add(word);
      }
    }
    return { ids, consumed };
  }
}
