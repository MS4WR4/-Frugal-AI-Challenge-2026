import type { QueryIntent, SupportedLanguage } from '../../types';
import { bridgeHassaniyaQuery } from './hassaniyaBridge';
import type { CategoryLexicon } from './categoryLexicon';
import { detectQueryLanguage } from './languageDetect';
import { normalizeForSearch } from './normalize';

/** Function words ignored when judging what a question is about. Negations are NOT here. */
const STOPWORDS = new Set(
  `le la les l de du des d un une et ou en au aux a est sont ete etait ce cette cet ces qui que quoi quel quelle quels quelles
  qu comment pourquoi combien peux peut tu vous je j me moi m te toi nous on il elle ils elles y plus tres dans sur pour avec
  par se s si c ca cela son sa ses leur leurs mon ma mes ton ta tes notre votre lui eux avoir etre fait faire faut dire dis
  donne donner montre montrer voir veux voudrais aimerais svp stp merci puis the is are was were be been to of in on at by for
  with an and or what which who whom whose how why when where this that these those did does do can could would should i you he
  she it we they my your his her its our their me him us them about tell show give please there here any some has have had yes
  will see t ont quelqu someone something might may look like ever sans without no into onto from than then also just very much many
  celui celle ceux celles ci one ones بهذا بهذه هاد هاذ هاذي
  ما هو هي في من عن على الى مع هل كيف متى اين ماذا التي الذي هذا هذه ذلك تلك لي لك انا انت نحن هم كان كانت يكون و او ثم قد لقد
  ان الي عند كل بعض اي يا لو نعم شي اللي اعطني اعطيني اخبرني حدثني قل اريد ارجو رجاء فضلك اكثر جدا ايضا فقط`
    .split(/\s+/)
    .filter(Boolean)
    .map(normalizeForSearch),
);

/** Words that describe the museum itself: they match everything, so they carry no evidence. */
const GENERIC_WORDS = new Set(
  `musee museum reussite reussites achievement achievements accomplissement decouverte decouvertes discovery discoveries
  avancee avancees breakthrough breakthroughs invention inventions innovation innovations evenement evenements event events
  exploit exploits feat feats اختراع اختراعات الاختراعات الاختراع الانجاز الموضوع معرفه
  histoire history historique historical humanite humanity humaine human principal principale major main grande grand grands
  grandes big great annee annees year years epoque passe passee happened happen arrive arrivee liste list lister toutes tous
  all sujet sujets topic topics theme themes domaine domaines field chose choses thing things contenu content information
  informations info infos savoir know connaitre parle parler talk assistant muse question questions exemple example examples
  متحف المتحف انجاز انجازات الانجازات اكتشاف اكتشافات الاكتشافات حدث احداث تاريخ التاريخ عام سنه السنه اهم مهم قايمه موضوع
  مواضيع معلومات البشريه الانسانيه صار مثال`
    .split(/\s+/)
    .filter(Boolean)
    .map(normalizeForSearch),
);

/** Words by which a visitor points at "an achievement" without naming it. */
const ENTRY_WORDS = new Set(
  `exploit exploits invention inventions reussite reussites achievement achievements decouverte discovery feat fiche
  انجاز الانجاز اختراع الاختراع اكتشاف الاكتشاف`
    .split(/\s+/)
    .filter(Boolean)
    .map(normalizeForSearch),
);

/** Words that negate what follows ("pas des scénarios futurs"). Kept out of the topic, never dropped silently. */
const NEGATIONS = new Set(['pas', 'ne', 'non', 'not', 'ليس', 'ليست', 'غير', 'ماهي', 'موش'].map(normalizeForSearch));

const TRIGGER_EXACT = new Set<string>();
const TRIGGER_PREFIXES: string[] = [];

/** A pattern ending with `*` matches as a word prefix; otherwise as a whole word or phrase. */
function buildMatcher(patterns: string[], asTrigger = true): (padded: string) => boolean {
  const compiled = patterns.map((raw) => {
    const prefix = raw.endsWith('*');
    const text = normalizeForSearch(prefix ? raw.slice(0, -1) : raw);
    // Words of intent patterns signal what to do, not what the question is about.
    if (asTrigger) {
      const words = text.split(' ');
      if (prefix && words.length === 1) TRIGGER_PREFIXES.push(text);
      else for (const word of words) TRIGGER_EXACT.add(word);
    }
    return { text, prefix };
  });
  return (padded) => compiled.some(({ text, prefix }) => text && padded.includes(prefix ? ` ${text}` : ` ${text} `));
}

const isGreeting = buildMatcher(['bonjour', 'bonsoir', 'salut', 'coucou', 'hello', 'hi', 'hey', 'good morning', 'سلام', 'السلام عليكم', 'مرحبا', 'اهلا', 'لاباس', 'شحالك']);
const isHelp = buildMatcher(['que peux tu faire', 'que sais tu faire', 'tu peux faire quoi', 'a quoi sers tu', 'what can you do', 'help', 'aide', 'aide moi', 'aidez moi', 'مساعده', 'ماذا تستطيع', 'ساعدني']);
const isCompare = buildMatcher(['compar*', 'differenc*', 'versus', 'vs', 'par rapport', 'قارن', 'مقارنه', 'الفرق', 'فرق']);
const isPreviousRef = buildMatcher(['precedent*', 'previous', 'd avant', 'last one', 'earlier one', 'السابق', 'السابقه']);
const isRecommend = buildMatcher([
  'recommand*', 'recommend*', 'suggest*', 'sugger*', 'conseill*', 'que voir', 'quoi voir', 'a voir', 'what to see',
  'should i see', 'should i visit', 'visiter', 'visite', 'parcours', 'itineraire', 'itinerary', 'guided tour', 'guide moi',
  'guide me', 'j aime', 'j adore', 'i like', 'i love', 'loves', 'interested in', 'm interesse', 'interesse par',
  'passionne*', 'اقترح', 'اقتراح', 'انصح', 'جوله', 'مسار', 'دورني', 'احب', 'نبغي', 'مهتم', 'يهمني',
  // Visitor wording of the interface: "which ones are related to this one".
  'lie a', 'lies a', 'liee a', 'liees a', 'en lien avec', 'related to', 'similar to', 'similaires a', 'المرتبطه', 'مرتبطه', 'المشابهه',
]);
// "What can I discover?" — an open invitation to be shown around, not a topic.
const isBrowse = buildMatcher([
  'que puis je decouvrir', 'que puis je voir', 'que peut on decouvrir', 'que peut on voir', 'quoi decouvrir', 'que decouvrir', 'a decouvrir',
  'what can i discover', 'what can i see', 'what is there to see', 'what is there to discover',
  'ماذا يمكنني ان اكتشف', 'ماذا يمكنني ان ارى', 'ماذا اكتشف', 'ماذا يمكن ان اكتشف', 'شنهو نقدر نكتشف', 'شنهو نقدر نشوف', 'شنو نقدر نكتشف',
]);
// "Where should I start my visit?"
const isStart = buildMatcher([
  'ou commencer', 'par ou commencer', 'par quoi commencer', 'commencer ma visite', 'commencer la visite', 'debuter ma visite', 'debuter la visite', 'debut de la visite',
  'where to start', 'where should i start', 'where do i start', 'where to begin', 'where should i begin', 'start my visit', 'start the visit', 'begin my visit',
  'من اين ابدا', 'ابدا زيارتي', 'ابدا الزياره', 'بدايه الزياره', 'منين نبدا', 'نبدا الزياره', 'نبدا زيارتي',
]);
const isExhibition = buildMatcher(['exposition*', 'exhibition*', 'salle*', 'galerie*', 'gallery', 'galleries', 'room', 'section*', 'معرض', 'المعرض', 'معارض', 'المعارض', 'قاعه', 'القاعه', 'قسم', 'القسم']);
const isWhere = buildMatcher(['ou', 'where', 'trouver', 'trouve', 'find', 'discover', 'decouvrir', 'laquelle', 'which', 'اين', 'وين', 'فين', 'نلقى', 'اجد']);
const isSimplify = buildMatcher(['ابسط', 'مبسط', 'simpl*', 'facile*', 'easy', 'easier', 'eli5', 'en bref', 'resum*', 'summar*', 'in short', 'brief*', 'vulgaris*', 'بسط', 'بسيط', 'ببساطه', 'لخص', 'ملخص', 'باختصار']);
const isChild = buildMatcher(['pour un enfant', 'pour enfant', 'pour enfants', 'pour les enfants', 'a un enfant', 'aux enfants', 'for a child', 'for children', 'for kids', 'for a kid', 'to a child', 'eli5', 'للاطفال', 'لطفل', 'للصغار']);
const isDetail = buildMatcher(['detail*', 'en profondeur', 'approfondi*', 'in depth', 'elaborate', 'techniquement', 'en savoir plus', 'tell me more', 'more about', 'dis m en plus', 'تفاصيل', 'بالتفصيل', 'المزيد', 'learn more']);
const isImpact = buildMatcher(['impact*', 'consequence*', 'effet', 'effets', 'effect', 'effects', 'important', 'importante', 'importance', 'matter', 'matters', 'a quoi ca sert', 'a quoi sert', 'what for', 'benefit*', 'utilite', 'اهميه', 'اثر', 'اثره', 'تاثير', 'فايده', 'نتايج']);
const isDefinition = buildMatcher(['c est quoi', 'qu est ce', 'what is', 'what are', 'what s', 'define', 'definition', 'definis', 'que signifie', 'veut dire', 'meaning of', 'ما هو', 'ما هي', 'شنهو', 'شنو', 'تعريف']);
const isExplain = buildMatcher(['شرح', 'اشرحوا', 'اشرحي', 'expli*', 'explain*', 'pourquoi', 'why', 'comment', 'how', 'parle moi', 'tell me', 'decri*', 'describe', 'اشرح', 'لماذا', 'كيف', 'حدثني', 'كيفاش', 'علاش', 'خبرني']);
const isWhen = buildMatcher(['quand', 'en quelle annee', 'quelle annee', 'what year', 'when', 'date', 'متى', 'امتى', 'اي سنه', 'اي عام']);
const isHowMany = buildMatcher(['combien', 'how many', 'how much', 'how long', 'how big', 'how far', 'quelle taille', 'quelle est la taille', 'what size', 'كم']);
const isWho = buildMatcher(['qui', 'who', 'whom', 'شكون', 'منهو']);
const isTimeline = buildMatcher(['chronologie', 'chronologique*', 'timeline', 'frise', 'evolution', 'au fil du temps', 'over time', 'history of', 'histoire de', 'التسلسل الزمني', 'الخط الزمني']);
const isExample = buildMatcher(['autre exemple', 'un autre', 'une autre', 'd autres', 'another example', 'another one', 'another', 'other examples', 'encore un', 'مثال اخر', 'غيره', 'اخر']);
const isDeictic = buildMatcher([
  'ici', 'cette salle', 'cette exposition', 'cette oeuvre', 'cette fiche', 'cette reussite', 'ce que je vois', 'devant moi',
  'here', 'this room', 'this exhibition', 'this exhibit', 'this achievement', 'in front of me', 'هنا', 'هذه القاعه',
  'هذا المعرض', 'هذا الانجاز', 'هون', 'هوني', 'هاذ القاعه', 'هاد القاعه',
]);
const isFuture = buildMatcher(['futur*', 'avenir', 'prospect*', 'scenario*', 'imagin*', 'future', 'المستقبل', 'مستقبل', 'مستقبلي', 'المستقبليه', 'سيناريو', 'سيناريوهات', 'السيناريوهات', 'المتخيله', 'متخيله', 'تصور']);
const isPast = buildMatcher(['historique*', 'reel*', 'verifie*', 'vraiment', 'historical', 'real', 'actually', 'verified', 'تاريخي', 'حقيقي', 'فعلا']);
/** Range markers are not triggers on their own ("avant" may be a topic word elsewhere). */
const RANGE_BETWEEN = /\b(?:entre|between|from|de|من)\s+((?:19|20)\d{2})\s+(?:et|and|to|a|au|الى|و)\s+((?:19|20)\d{2})\b/;
const RANGE_SINCE = /\b(?:depuis|since|apres|after|a partir de|from|منذ|بعد)\s+((?:19|20)\d{2})\b/;
const RANGE_BEFORE = /\b(?:avant|before|until|jusqu en|jusqu a|قبل)\s+((?:19|20)\d{2})\b/;
const RANGE_DECADE = /\b(?:annees\s+)?((?:19|20)\d0)s?\b/;

function isTrigger(token: string): boolean {
  return TRIGGER_EXACT.has(token) || TRIGGER_PREFIXES.some((p) => token.startsWith(p));
}

const COMPARE_SPLITTER = / (?:et|and|vs|versus|avec|with|contre|against|par rapport a|ou|or|و|مع|ام) /;

export type QuestionType = 'when' | 'who' | 'how-many' | 'why' | 'how' | null;

export interface QueryAnalysis {
  raw: string;
  language: SupportedLanguage;
  /** Normalized query used for retrieval (Hassaniya terms bridged to Arabic concepts). */
  normalized: string;
  intent: QueryIntent;
  questionType: QuestionType;
  years: number[];
  /** Inclusive range for "between 2019 and 2021", "since 2024", "before 2010", "the 2010s". */
  yearRange?: { from: number; to: number };
  categoryIds: string[];
  /** Words that carry the topic of the question. */
  contentTerms: string[];
  compareSegments: string[];
  wantsChildLevel: boolean;
  wantsDetail: boolean;
  wantsImpact: boolean;
  wantsAnother: boolean;
  /** "Where should I start my visit?" */
  wantsStart: boolean;
  /** The question names "an achievement" without saying which ("explain this achievement"). */
  mentionsEntry: boolean;
  comparesWithPrevious: boolean;
  isDeictic: boolean;
  statusFilter?: 'historical' | 'future-scenario';
  hassaniyaBridged: boolean;
  hassaniyaMatchedTerms: string[];
}

export function analyzeQuery(
  rawQuery: string,
  preferredLanguage: SupportedLanguage,
  lexicon: CategoryLexicon,
  yearRange: { min: number; max: number },
): QueryAnalysis {
  const raw = rawQuery.trim().slice(0, 500);
  const detected = detectQueryLanguage(raw, preferredLanguage);
  const useHassaniya = preferredLanguage === 'mey' || detected === 'mey';
  const language: SupportedLanguage = useHassaniya ? 'mey' : detected;
  const bridge = useHassaniya ? bridgeHassaniyaQuery(raw) : null;
  const bridged = Boolean(bridge && bridge.matchedTerms.length > 0);

  const baseNorm = normalizeForSearch(raw);
  const normalized = bridged ? normalizeForSearch(bridge!.bridgedQuery) : baseNorm;
  const padded = ` ${baseNorm} `;
  // French "j'ai" normalizes to "j ai": that "ai" is a verb, not the AI topic.
  const tokens = baseNorm.split(' ').filter((tok, i, arr) => tok && !(tok === 'ai' && arr[i - 1] === 'j'));

  /* ---- Dates ---- */
  const inMuseumEra = (y: number) => y >= yearRange.min - 5 && y <= yearRange.max + 5;
  const years = Array.from(new Set((baseNorm.match(/\b(?:19|20)\d{2}\b/g) ?? []).map(Number))).filter(inMuseumEra);
  let range: QueryAnalysis['yearRange'];
  const between = RANGE_BETWEEN.exec(baseNorm);
  const since = RANGE_SINCE.exec(baseNorm);
  const before = RANGE_BEFORE.exec(baseNorm);
  const decade = /\bannees\b|\d0s\b/.test(baseNorm) ? RANGE_DECADE.exec(baseNorm) : null;
  if (between) range = { from: Math.min(+between[1]!, +between[2]!), to: Math.max(+between[1]!, +between[2]!) };
  else if (since) range = { from: +since[1]!, to: yearRange.max };
  else if (before) range = { from: yearRange.min, to: +before[1]! - 1 };
  else if (decade) range = { from: +decade[1]!, to: +decade[1]! + 9 };

  const category = lexicon.match(normalized);
  const rangeWords = new Set(['entre', 'between', 'depuis', 'since', 'apres', 'after', 'avant', 'before', 'until', 'partir', 'منذ', 'بعد', 'قبل']);

  const contentTerms = tokens.filter(
    (tok) =>
      tok.length >= 2 &&
      !/^\d+$/.test(tok) &&
      !STOPWORDS.has(tok) &&
      !GENERIC_WORDS.has(tok) &&
      !NEGATIONS.has(tok) &&
      !isTrigger(tok) &&
      !(range && rangeWords.has(tok)) &&
      !category.consumed.has(tok),
  );
  const hasTopic = contentTerms.length > 0;

  /* ---- Signals ---- */
  const compare = isCompare(padded);
  const wantsChildLevel = isChild(padded);
  const simplify = isSimplify(padded) || wantsChildLevel;
  const wantsDetail = isDetail(padded);
  const wantsImpact = isImpact(padded);
  const wantsAnother = isExample(padded);
  const deictic = isDeictic(padded) || Boolean(bridge?.isContextualHere);
  const wantsFuture = isFuture(padded);
  const wantsPast = isPast(padded);
  const where = isWhere(padded);
  const wantsStart = isStart(padded) && contentTerms.length < 2;
  const wantsBrowse = isBrowse(padded) && contentTerms.length < 2;
  const mentionsEntry = tokens.some((tok) => ENTRY_WORDS.has(tok));

  // "not future scenarios" / "pas des scénarios futurs": a negation shortly before the status word flips it.
  const negated = (matcher: (p: string) => boolean): boolean => {
    for (let i = 0; i < tokens.length; i++) {
      if (!matcher(` ${tokens[i]} `)) continue;
      if (tokens.slice(Math.max(0, i - 3), i).some((t) => NEGATIONS.has(t))) return true;
    }
    return false;
  };
  let statusFilter: QueryAnalysis['statusFilter'];
  if (wantsFuture && !wantsPast) statusFilter = negated(isFuture) ? 'historical' : 'future-scenario';
  else if (wantsPast && !wantsFuture) statusFilter = negated(isPast) ? 'future-scenario' : 'historical';

  let questionType: QuestionType = null;
  if (isWhen(padded)) questionType = 'when';
  else if (isHowMany(padded)) questionType = 'how-many';
  else if (isWho(padded) || tokens[0] === 'من') questionType = 'who';
  else if (/ (pourquoi|why|لماذا|علاش) /.test(padded)) questionType = 'why';
  else if (/ (comment|how|كيف|كيفاش) /.test(padded)) questionType = 'how';

  let compareSegments: string[] = [];
  if (compare) {
    const kept = tokens.filter((t) => (!isTrigger(t) && !STOPWORDS.has(t)) || /^(et|and|ou|or|avec|with|vs|versus|contre|و|مع|ام)$/.test(t));
    compareSegments = ` ${kept.join(' ')} `.split(COMPARE_SPLITTER).map((s) => s.trim()).filter((s) => s.length >= 2);
  }

  /* ---- Intent ---- */
  let intent: QueryIntent;
  const bare = !hasTopic && years.length === 0 && category.ids.length === 0;
  if (tokens.length === 0) intent = 'unknown';
  else if ((isGreeting(padded) || isHelp(padded)) && bare && tokens.length <= 6) intent = 'greeting';
  else if (compare || (years.length >= 2 && !range)) intent = 'compare';
  else if (range || isTimeline(padded)) intent = 'timeline';
  else if (wantsStart || wantsBrowse) intent = 'recommend';
  else if (wantsAnother && contentTerms.length < 2) intent = 'example';
  else if (isRecommend(padded) && (contentTerms.length < 3 || category.ids.length > 0)) intent = 'recommend';
  else if (isExhibition(padded) && (where || !hasTopic)) intent = 'find-exhibition';
  else if (where && / (ou|where|اين|وين|فين) /.test(padded) && !questionType) intent = 'navigate';
  else if (!hasTopic && category.ids.length > 0) intent = 'by-category';
  else if (!hasTopic && years.length === 1 && !questionType) intent = 'by-year';
  else if (simplify) intent = 'simplify';
  else if (wantsDetail) intent = 'detail';
  else if (wantsImpact) intent = 'impact';
  else if (questionType === 'when' || questionType === 'who' || questionType === 'how-many') intent = 'factual';
  // "What are the imagined future scenarios?": a status with no topic is a list, not a definition.
  else if (statusFilter && !hasTopic && !deictic) intent = 'by-category';
  else if (isDefinition(padded)) intent = 'definition';
  else if (isExplain(padded)) intent = 'explain';
  else if (hasTopic || deictic) intent = 'search';
  else if (statusFilter) intent = 'by-category';
  else if (tokens.some((tok) => GENERIC_WORDS.has(tok))) intent = 'recommend';
  else intent = 'unknown';

  return {
    raw,
    language,
    normalized,
    intent,
    questionType,
    years,
    yearRange: range,
    categoryIds: category.ids,
    contentTerms,
    compareSegments,
    wantsChildLevel,
    wantsDetail,
    wantsImpact,
    wantsAnother,
    wantsStart,
    mentionsEntry,
    comparesWithPrevious: compare && isPreviousRef(padded),
    isDeictic: deictic,
    statusFilter,
    hassaniyaBridged: bridged,
    hassaniyaMatchedTerms: bridge?.matchedTerms ?? [],
  };
}

export { STOPWORDS };
