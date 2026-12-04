import { normalizeArabicVariants } from './normalize';

export interface HassaniyaGlossaryEntry {
  mey: string[];
  arConcept: string;
  searchKeywords: string[];
}

/**
 * Curated Hassaniya Language Bridge (Provisional — pending native speaker linguistic review).
 * Maps Hassaniya visitor terms, spelling variants, and question patterns to standard Arabic
 * and generic retrieval concepts, without assuming any model understands Hassaniya natively.
 * The glossary contains general vocabulary only; it never references specific museum entries.
 */
export const HASSANIYA_GLOSSARY: HassaniyaGlossaryEntry[] = [
  {
    mey: ['شنهو', 'شنو', 'اشنهو', 'اشنو', 'اشني', 'شنوه'],
    arConcept: 'ما هو',
    searchKeywords: [],
  },
  {
    mey: ['امتى', 'فوقتاش', 'وقتاش'],
    arConcept: 'متى تاريخ عام',
    searchKeywords: [],
  },
  {
    mey: ['وين', 'فاين', 'فين', 'فاش', 'ابلاصة'],
    arConcept: 'أين موقع',
    searchKeywords: [],
  },
  {
    mey: ['هون', 'هوني', 'هاذ القاعة', 'هاد القاعة', 'هاد البلاصة', 'هاذ البلاصة'],
    arConcept: 'هنا هذا المعرض',
    searchKeywords: ['here', 'exhibition'],
  },
  {
    mey: ['كفاش', 'كيفاش', 'كيفت', 'كيف'],
    arConcept: 'كيف شرح',
    searchKeywords: ['explain'],
  },
  {
    mey: ['شكون', 'منهو', 'من هو'],
    arConcept: 'من العالم الباحث',
    searchKeywords: [],
  },
  {
    mey: ['ضو', 'الضو', 'كهربا', 'انيرجي'],
    arConcept: 'كهرباء طاقة شمسية',
    searchKeywords: ['solar', 'energy'],
  },
  {
    mey: ['شمس', 'الشمس', 'شمسي'],
    arConcept: 'طاقة شمسية ألواح شمسية',
    searchKeywords: ['solar'],
  },
  {
    mey: ['الما', 'مية', 'ميه', 'اميه'],
    arConcept: 'ماء تحلية المياه عذب',
    searchKeywords: ['water'],
  },
  {
    mey: ['دوا', 'الدوا', 'تداوي', 'علاج', 'مرض', 'صحا', 'صحة'],
    arConcept: 'طب لقاح علاج صحة',
    searchKeywords: ['medicine'],
  },
  {
    mey: ['حمة', 'حمى', 'ناموس', 'ملاريا'],
    arConcept: 'ملاريا لقاح أطفال',
    searchKeywords: [],
  },
  {
    mey: ['قراية', 'القراية', 'مدرسة', 'قرا', 'تعلم'],
    arConcept: 'تعليم مدرسة مساقات مفتوحة',
    searchKeywords: ['education'],
  },
  {
    mey: ['نجوم', 'سما', 'السما', 'قمر', 'فضا', 'الفضا'],
    arConcept: 'فضاء تلسكوب نجوم قمر كواكب',
    searchKeywords: ['space'],
  },
  {
    mey: ['كحلة', 'ثقب اسود', 'مظلم'],
    arConcept: 'ثقب أسود مرصد',
    searchKeywords: [],
  },
  {
    mey: ['حاسوب', 'اوريناتور', 'تلفون', 'بورتابل', 'انتلجنس'],
    arConcept: 'ذكاء اصطناعي حوسبة تقنية',
    searchKeywords: ['ai'],
  },
  {
    mey: ['خفيف', 'مقتصد', 'بلا انترنت', 'بلا ويفي', 'بلا كونيكسيو', 'اوفلاين'],
    arConcept: 'مقتصد دون اتصال محلي',
    searchKeywords: [],
  },
  {
    mey: ['مخطوطات', 'كتب قديمة', 'شنقيط', 'وادان', 'تراث', 'تاريخنا'],
    arConcept: 'مخطوطات شنقيط وادان تراث ثقافة',
    searchKeywords: ['heritage', 'culture'],
  },
  {
    mey: ['شجر', 'صحرا', 'الصحرا', 'تصحر', 'ساحل', 'رمل'],
    arConcept: 'السور الأخضر تشجير الساحل بيئة',
    searchKeywords: ['environment'],
  },
  {
    mey: ['طوبيس', 'كار', 'قطار', 'تران', 'طيارة', 'سفينة'],
    arConcept: 'نقل قطار حافلات كهربائية طيران شمسي',
    searchKeywords: ['transportation'],
  },
  {
    mey: ['بكري', 'الماضي', 'جاي', 'المستقبل', 'القدام', 'فرق'],
    arConcept: 'مقارنة تاريخ مستقبل سيناريو',
    searchKeywords: ['compare', 'future'],
  },
  {
    mey: ['زيارة', 'جولة', 'دورني', 'برنامج', 'مسار'],
    arConcept: 'جولة ذكية مسار زيارة',
    searchKeywords: ['tour', 'itinerary'],
  },
  {
    mey: ['توصيل', 'تواصل', 'خصوصية', 'سري'],
    arConcept: 'خصوصية حماية البيانات حقوق',
    searchKeywords: ['privacy'],
  },
  {
    mey: ['حسانية', 'الحسانية', 'لهجة', 'لغات'],
    arConcept: 'الحسانية لغات أرشيف صوتي',
    searchKeywords: ['hassaniya', 'language'],
  },
];

const FUNCTIONAL_CONCEPTS = new Set(['ما هو', 'متى تاريخ عام', 'أين موقع', 'هنا هذا المعرض', 'كيف شرح', 'من العالم الباحث']);

export interface HassaniyaBridgeResult {
  bridgedQuery: string;
  matchedTerms: string[];
  projectedArabicConcepts: string[];
  projectedKeywords: string[];
  isContextualHere: boolean;
  provisionalNotice: string;
}

export const HASSANIYA_PROVISIONAL_NOTICE =
  'جسر الحسانية (إصدار تجريبي): يتم ربط مصطلحات الحسانية بمفاهيم الأرشيف العربي ومتعدد اللغات، ويحتاج إلى تدقيق لغوي من متحدثين أصليين.';

export function bridgeHassaniyaQuery(query: string): HassaniyaBridgeResult {
  // Whole-word matching: Hassaniya variants are short and must not match inside other words.
  const normalized = ` ${normalizeArabicVariants(query).replace(/[^\p{L}\p{N}]+/gu, ' ')} `;
  const matchedTerms: string[] = [];
  const projectedArabicConcepts: string[] = [];
  const projectedKeywords: string[] = [];
  let isContextualHere = false;

  for (const entry of HASSANIYA_GLOSSARY) {
    for (const variant of entry.mey) {
      const normVariant = normalizeArabicVariants(variant);
      if (normalized.includes(` ${normVariant} `)) {
        matchedTerms.push(variant);
        // Question words (what/when/where/how/who) are understood but not searched for.
        if (!FUNCTIONAL_CONCEPTS.has(entry.arConcept)) {
          projectedArabicConcepts.push(entry.arConcept);
          projectedKeywords.push(...entry.searchKeywords);
        }
        if (entry.searchKeywords.includes('here')) {
          isContextualHere = true;
        }
        break;
      }
    }
  }

  const bridgedQuery = [
    query,
    ...projectedArabicConcepts,
    ...projectedKeywords,
  ]
    .join(' ')
    .trim();

  return {
    bridgedQuery,
    matchedTerms: Array.from(new Set(matchedTerms)),
    projectedArabicConcepts: Array.from(new Set(projectedArabicConcepts)),
    projectedKeywords: Array.from(new Set(projectedKeywords)),
    isContextualHere,
    provisionalNotice: HASSANIYA_PROVISIONAL_NOTICE,
  };
}
