import { normalizeForSearch } from './normalize';

/**
 * Museum concept dictionary used for controlled query expansion.
 *
 * - `equivalents`: the same thing said differently or in another language (abbreviations,
 *   translations, spelling habits). Expanded with weight ECO_CONFIG.expansion.equivalentWeight.
 * - `related`: narrower terms a visitor probably means by a broad theme ("healthcare" →
 *   vaccines, treatments…). Expanded with the lower weight ECO_CONFIG.expansion.relatedWeight.
 *
 * It holds general vocabulary for science-and-society museums, never references to specific
 * museum entries. Hosts extend it through the provider's `synonyms` (equivalents) prop.
 */
export interface Concept {
  equivalents: string[];
  related?: string[];
}

export const DEFAULT_CONCEPTS: Concept[] = [
  // Health
  { equivalents: ['sante', 'soins', 'soins medicaux', 'healthcare', 'health', 'health care', 'الصحه', 'الرعايه الصحيه'], related: ['medecine', 'medicine', 'medical', 'vaccin', 'vaccine', 'traitement', 'treatment', 'therapie', 'therapy', 'maladie', 'disease', 'clinique', 'clinic', 'طب', 'علاج', 'لقاح'] },
  { equivalents: ['vaccin', 'vaccine', 'vaccination', 'immunisation', 'immunization', 'لقاح', 'تطعيم'] },
  { equivalents: ['arnm', 'mrna', 'arn messager', 'messenger rna'] },
  { equivalents: ['paludisme', 'malaria', 'ملاريا'], related: ['moustique', 'mosquito', 'بعوض'] },
  { equivalents: ['adn', 'dna', 'الحمض النووي'], related: ['gene', 'genetique', 'genetic', 'genome', 'genomique', 'genomic', 'جيني', 'جينات'] },
  { equivalents: ['gene', 'genes', 'genetique', 'genetic', 'genetics', 'genome', 'genomique', 'genomic', 'جيني', 'جينات', 'وراثي'] },
  { equivalents: ['maladie', 'disease', 'illness', 'مرض', 'امراض'] },
  { equivalents: ['cellule', 'cell', 'خليه', 'خلايا'] },
  { equivalents: ['proteine', 'protein', 'بروتين'] },
  // Energy and environment
  { equivalents: ['energie propre', 'energies propres', 'clean energy', 'clean power', 'energie renouvelable', 'energies renouvelables', 'renouvelable', 'renewable', 'renewables', 'renewable energy', 'طاقه متجدده', 'طاقه نظيفه'], related: ['solaire', 'solar', 'eolien', 'wind', 'photovoltaique', 'durable', 'sustainable', 'sustainability', 'شمسيه'] },
  { equivalents: ['solaire', 'solar', 'soleil', 'sun', 'sunlight', 'photovoltaique', 'photovoltaic', 'photovoltaics', 'pv', 'شمسيه', 'شمسي', 'شمس'] },
  { equivalents: ['energie', 'energy', 'electricite', 'electricity', 'power', 'طاقه', 'كهرباء'] },
  { equivalents: ['climat', 'climate', 'climatique', 'مناخ', 'مناخي'], related: ['rechauffement', 'warming', 'carbone', 'carbon', 'emissions', 'احتباس'] },
  { equivalents: ['eau', 'water', 'مياه', 'ماء'], related: ['dessalement', 'desalination', 'potable', 'drinkable', 'drinking', 'تحليه'] },
  { equivalents: ['desert', 'desertification', 'تصحر', 'صحراء'], related: ['sahel', 'sahara', 'reboisement', 'reforestation', 'arbre', 'tree', 'الساحل', 'تشجير', 'اشجار'] },
  { equivalents: ['environnement', 'environment', 'ecologie', 'ecology', 'nature', 'البييه'], related: ['climat', 'climate', 'ecosysteme', 'ecosystem', 'biodiversite', 'biodiversity'] },
  // Space and physics
  { equivalents: ['exploration spatiale', 'space exploration', 'astronomie', 'astronomy', 'cosmos', 'univers', 'universe', 'الفلك', 'استكشاف الفضاء', 'الكون'], related: ['telescope', 'satellite', 'mission', 'sonde', 'probe', 'spacecraft', 'galaxie', 'galaxy', 'planete', 'planet', 'تلسكوب', 'مجره'] },
  { equivalents: ['telescope', 'observatoire', 'observatory', 'تلسكوب', 'مرصد'] },
  { equivalents: ['trou noir', 'black hole', 'ثقب اسود'] },
  { equivalents: ['comete', 'comet', 'مذنب'] },
  { equivalents: ['asteroide', 'asteroid', 'كويكب'], related: ['space rock', 'geocroiseur', 'near earth object'] },
  { equivalents: ['lune', 'lunaire', 'lunar', 'moon', 'القمر', 'قمر'] },
  { equivalents: ['vaisseau', 'sonde', 'spacecraft', 'probe', 'مسبار', 'مركبه'] },
  { equivalents: ['particule', 'particle', 'جسيم'], related: ['hadron', 'proton', 'boson', 'collisionneur', 'collider', 'accelerateur', 'accelerator'] },
  // Digital and AI
  { equivalents: ['ia', 'intelligence artificielle', 'artificial intelligence', 'ذكاء اصطناعي', 'الذكاء الاصطناعي'], related: ['machine learning', 'apprentissage automatique', 'reseau de neurones', 'neural network', 'modele', 'model', 'automatisation', 'automation', 'تعلم الاله'] },
  { equivalents: ['machine learning', 'apprentissage automatique', 'apprentissage machine', 'ml', 'deep learning', 'apprentissage profond', 'reseaux de neurones', 'neural networks', 'تعلم الاله'], related: ['ia', 'intelligence artificielle', 'artificial intelligence', 'neural', 'neuronal'] },
  { equivalents: ['ordinateur', 'computer', 'informatique', 'computing', 'حاسوب', 'حواسيب'], related: ['logiciel', 'software', 'materiel', 'hardware', 'numerique', 'digital', 'navigateur', 'browser'] },
  { equivalents: ['navigateur', 'browser', 'web', 'متصفح'] },
  { equivalents: ['hors ligne', 'offline', 'sans internet', 'sans connexion', 'without internet', 'دون اتصال', 'بلا انترنت'] },
  { equivalents: ['confidentialite', 'vie privee', 'privacy', 'donnees personnelles', 'personal data', 'personal info', 'خصوصيه', 'بيانات شخصيه'] },
  { equivalents: ['rgpd', 'gdpr'] },
  { equivalents: ['capteur', 'sensor', 'مستشعر'] },
  // Society, education, culture
  { equivalents: ['ecole', 'school', 'classe', 'classroom', 'مدرسه'], related: ['education', 'enseignement', 'apprendre', 'learning', 'eleve', 'student', 'تعليم'] },
  { equivalents: ['education', 'enseignement', 'apprentissage', 'learning', 'apprendre', 'learn', 'formation', 'تعليم', 'تعلم'], related: ['cours', 'course', 'courses', 'lecture', 'lectures', 'universite', 'university', 'ecole', 'school'] },
  { equivalents: ['en ligne', 'online', 'a distance', 'distance', 'remote', 'internet', 'عن بعد'] },
  { equivalents: ['gratuit', 'gratuitement', 'free', 'libre', 'ouvert', 'open', 'مجاني', 'مفتوح'] },
  { equivalents: ['patrimoine', 'heritage', 'تراث'], related: ['manuscrit', 'manuscript', 'archive', 'مخطوطات'] },
  { equivalents: ['manuscrit', 'manuscript', 'مخطوط', 'مخطوطات'] },
  { equivalents: ['langue', 'language', 'dialecte', 'dialect', 'لغه', 'لهجه'] },
  { equivalents: ['handicap', 'handicape', 'disability', 'disabilities', 'disabled', 'اعاقه'], related: ['accessibilite', 'accessibility', 'inclusion'] },
  { equivalents: ['onu', 'nations unies', 'un', 'united nations', 'الامم المتحده'] },
  { equivalents: ['oms', 'organisation mondiale de la sante', 'who', 'world health organization', 'منظمه الصحه العالميه'] },
  { equivalents: ['odd', 'objectifs de developpement durable', 'sdg', 'sdgs', 'sustainable development goals', 'اهداف التنميه المستدامه'] },
  { equivalents: ['traite', 'treaty', 'convention', 'accord', 'agreement', 'معاهده', 'اتفاقيه', 'اتفاق'] },
  { equivalents: ['loi', 'law', 'reglement', 'regulation', 'rule', 'قانون'] },
  // Transport
  { equivalents: ['avion', 'plane', 'airplane', 'aircraft', 'aviation', 'طايره'] },
  { equivalents: ['train', 'rail', 'ferroviaire', 'railway', 'قطار'] },
  { equivalents: ['transport', 'mobilite', 'transportation', 'mobility', 'نقل'], related: ['bus', 'train', 'rail', 'avion', 'plane', 'navire', 'ship'] },
  // Cross-cutting
  { equivalents: ['cout', 'prix', 'cost', 'price', 'cheap', 'cheaper', 'bon marche', 'moins cher', 'تكلفه', 'رخيص'] },
  { equivalents: ['futur', 'future', 'avenir', 'demain', 'مستقبل'] },
  { equivalents: ['mobile', 'itinerant', 'ambulant', 'portable', 'متنقل'] },
];

export interface Expansion {
  term: string;
  weight: number;
}

/** Looks up concepts for single words and multi-word phrases of an already-normalised query. */
export class ConceptExpander {
  private readonly equivalents = new Map<string, Set<string>>();
  private readonly related = new Map<string, Set<string>>();
  private readonly phrases: string[] = [];

  constructor(extraEquivalentGroups: string[][] = []) {
    const concepts: Concept[] = [...DEFAULT_CONCEPTS, ...extraEquivalentGroups.map((equivalents) => ({ equivalents }))];
    for (const concept of concepts) {
      const eq = Array.from(new Set(concept.equivalents.map(normalizeForSearch).filter(Boolean)));
      const rel = Array.from(new Set((concept.related ?? []).map(normalizeForSearch).filter(Boolean)));
      for (const term of eq) {
        const eqSet = this.equivalents.get(term) ?? new Set<string>();
        for (const other of eq) if (other !== term) eqSet.add(other);
        this.equivalents.set(term, eqSet);
        if (rel.length > 0) {
          const relSet = this.related.get(term) ?? new Set<string>();
          for (const other of rel) relSet.add(other);
          this.related.set(term, relSet);
        }
        if (term.includes(' ') && !this.phrases.includes(term)) this.phrases.push(term);
      }
    }
  }

  private keysIn(normalizedQuery: string): string[] {
    const keys = normalizedQuery.split(' ').filter((w) => this.equivalents.has(w));
    const padded = ` ${normalizedQuery} `;
    for (const phrase of this.phrases) if (padded.includes(` ${phrase} `)) keys.push(phrase);
    return keys;
  }

  /** Multi-word concepts present in a normalised query, with their equivalents. */
  phrasesIn(normalizedQuery: string): Array<{ phrase: string; equivalents: string[] }> {
    const padded = ` ${normalizedQuery} `;
    return this.phrases
      .filter((phrase) => padded.includes(` ${phrase} `))
      .map((phrase) => ({ phrase, equivalents: Array.from(this.equivalents.get(phrase) ?? []) }));
  }

  /** Equivalent terms only (used to decide whether an entry "covers" a question word). */
  equivalentsOf(normalizedTerm: string): string[] {
    return Array.from(this.equivalents.get(normalizedTerm) ?? []);
  }

  /**
   * Bounded expansion of a query. Original words are never returned here; they keep weight 1.
   * @param maxTerms hard cap so that broad questions cannot drown the original words
   */
  expand(normalizedQuery: string, weights: { equivalent: number; related: number }, maxTerms: number): Expansion[] {
    const out = new Map<string, number>();
    const original = new Set(normalizedQuery.split(' '));
    const add = (term: string, weight: number) => {
      for (const word of term.split(' ')) {
        if (original.has(word) || word.length < 2) continue;
        if ((out.get(word) ?? 0) < weight) out.set(word, weight);
      }
    };
    for (const key of this.keysIn(normalizedQuery)) {
      for (const term of this.equivalents.get(key) ?? []) add(term, weights.equivalent);
      for (const term of this.related.get(key) ?? []) add(term, weights.related);
    }
    return Array.from(out, ([term, weight]) => ({ term, weight }))
      .sort((a, b) => b.weight - a.weight)
      .slice(0, maxTerms);
  }
}
