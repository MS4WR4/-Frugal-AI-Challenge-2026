import type { ReactNode } from 'react';

/* ------------------------------------------------------------------ */
/* Languages                                                           */
/* ------------------------------------------------------------------ */

/** `mey` = Hassaniya (ISO 639-3). Support is a curated, provisional bridge. */
export type SupportedLanguage = 'fr' | 'en' | 'ar' | 'mey';

export const SUPPORTED_LANGUAGES: readonly SupportedLanguage[] = ['fr', 'en', 'ar', 'mey'];

/** At least one language must be present. Missing languages fall back (see `pickText`). */
export type LocalizedText = Partial<Record<SupportedLanguage, string>>;
export type LocalizedKeywords = Partial<Record<SupportedLanguage, string[]>>;

/* ------------------------------------------------------------------ */
/* Museum data contract (what the host museum provides)                */
/* ------------------------------------------------------------------ */

export type AchievementStatus = 'historical' | 'future-scenario';

export interface MuseumSource {
  id: string;
  label: string;
  organization?: string;
  year?: number;
  /** Only http(s) URLs are rendered as links. */
  url?: string;
  /** `museum-scenario` marks an imagined projection, not an external reference. */
  type?: 'scientific' | 'institutional' | 'museum-scenario';
}

/** One museum achievement as provided by the host application. */
/** The five domains of the Musée de l'Humanité graphic charter. Anything else is shown neutrally. */
export const MUSEUM_DOMAINS = ['technologies', 'sante', 'energie', 'transport', 'societe'] as const;
export type MuseumDomainId = (typeof MUSEUM_DOMAINS)[number];

/**
 * Where an entry or an exhibition lives in the host museum, beyond a URL: a 3D scene, a layer,
 * a position, or any data the host wants handed back through `onNavigate`. Never interpreted
 * by the module.
 */
export interface MuseumLocation {
  scene?: string;
  layer?: string;
  position?: readonly number[];
  [key: string]: unknown;
}

/** What `onNavigate` receives next to the route. */
export interface NavigationTarget {
  achievementId?: string;
  exhibitionId?: string;
  domain?: MuseumDomainId;
  year?: number;
  /** `location.scene` of the record or exhibition when it is a string: the 3D scene to show. */
  scene?: string;
  /** The `location` of the record or exhibition, untouched (3D scene, layer, position…). */
  location?: MuseumLocation;
}

export interface HostMuseumRecord {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  year: number;
  /** Free-form category identifier (e.g. `medicine`, `space`). */
  category: string;
  /** Simplified description. Falls back to `description`. */
  simpleDescription?: LocalizedText;
  /** Explanation for children. Falls back to `simpleDescription`. */
  childDescription?: LocalizedText;
  /** Extra detail for the advanced level. */
  advancedNotes?: LocalizedText;
  socialImpact?: LocalizedText;
  keywords?: LocalizedKeywords;
  sources?: MuseumSource[];
  /** Exhibition this achievement belongs to. Defaults to `category`. */
  exhibitionId?: string;
  /** Official museum domain. When absent, the provider's `domainMap` is consulted; otherwise neutral. */
  domain?: MuseumDomainId;
  /** Route or identifier handed back to the host through `onNavigate`. */
  route?: string;
  /** Optional 3D/scene destination handed back untouched through `onNavigate`. */
  location?: MuseumLocation;
  relatedIds?: string[];
  /** Defaults to `future-scenario` when `year` is after the historical cutoff. */
  status?: AchievementStatus;
  scenarioNotice?: LocalizedText;
}

export interface MuseumExhibition {
  id: string;
  title: LocalizedText;
  description?: LocalizedText;
  route?: string;
  /** Official domain of the exhibition, when it has one. */
  domain?: MuseumDomainId;
  /** Optional 3D/scene destination handed back untouched through `onNavigate`. */
  location?: MuseumLocation;
}

/** Internal normalised form produced by the MuseumAdapter. */
export interface MuseumAchievement {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  simpleDescription: LocalizedText;
  childDescription: LocalizedText;
  advancedNotes?: LocalizedText;
  socialImpact?: LocalizedText;
  year: number;
  category: string;
  exhibitionId: string;
  status: AchievementStatus;
  scenarioNotice?: LocalizedText;
  keywords: LocalizedKeywords;
  sources: MuseumSource[];
  relatedIds: string[];
  route: string;
  domain?: MuseumDomainId;
  location?: MuseumLocation;
}

export interface MuseumKnowledge {
  /** Stable fingerprint of the knowledge content (ids + years), used to version caches. */
  version: string;
  achievements: MuseumAchievement[];
  exhibitions: MuseumExhibition[];
  byId: Map<string, MuseumAchievement>;
  /** Serialized size in bytes (measured). */
  bytes: number;
}

/** What the visitor is currently looking at in the host museum. */
export interface MuseumContextState {
  currentExhibitionId?: string;
  currentAchievementId?: string;
  currentTimelineYear?: number;
  /** Domain the visitor is browsing, when the host knows it. */
  currentDomain?: MuseumDomainId;
  /** Scene of a 3D museum the visitor is in (free-form host identifier). Passed through, never interpreted. */
  currentScene?: string;
}

/* ------------------------------------------------------------------ */
/* Engines and routing                                                 */
/* ------------------------------------------------------------------ */

export type EngineKind = 'eco' | 'smart' | 'cloud';
export type EngineMode = 'auto' | 'eco' | 'smart' | 'cloud';
export type DetailLevel = 'simple' | 'standard' | 'advanced';

export type QueryIntent =
  | 'search'
  | 'factual'
  | 'definition'
  | 'explain'
  | 'simplify'
  | 'detail'
  | 'impact'
  | 'compare'
  | 'timeline'
  | 'by-year'
  | 'by-category'
  | 'recommend'
  | 'find-exhibition'
  | 'navigate'
  | 'example'
  | 'greeting'
  | 'unknown';

/** How well the answer is supported by museum content. */
export type AnswerOutcome = 'supported' | 'partial' | 'clarification' | 'insufficient' | 'out-of-scope';

export interface AnswerEntryRef {
  id: string;
  year: number;
  title: string;
  status: AchievementStatus;
  text?: string;
}

/** Structured answer content. `text` on the message is the plain rendering of the same blocks. */
export type AnswerBlock =
  | { type: 'lead'; text: string }
  | { type: 'heading'; entry: AnswerEntryRef }
  | { type: 'text'; label?: string; text: string }
  | { type: 'list'; title?: string; items: AnswerEntryRef[] }
  | { type: 'timeline'; title?: string; items: AnswerEntryRef[] }
  | { type: 'comparison'; columns: Array<{ entry: AnswerEntryRef; category: string; summary: string; impact?: string }>; rowLabels: { year: string; nature: string; theme: string; summary: string; impact: string }; notes: string[] }
  | { type: 'note'; tone: 'future' | 'uncertain' | 'info'; text: string };

/** What the assistant is really doing right now (drives the orb and the status line). */
export type AssistantActivity = 'idle' | 'listening' | 'searching' | 'semantic' | 'cloud' | 'speaking' | 'offline' | 'error';

/** Real processing stage, reported while a question is being answered. */
export type ProcessingStage = 'understanding' | 'searching' | 'composing' | 'semantic' | 'cloud';

/** Qualitative evidence band. NOT a probability. */
export type EvidenceBand = 'strong' | 'moderate' | 'weak' | 'none';

export type RouteReason =
  | 'eco-sufficient'
  | 'eco-forced'
  | 'eco-no-model'
  | 'eco-low-device'
  | 'eco-smart-failed'
  | 'smart-semantic'
  | 'smart-preferred'
  | 'cloud-enhanced'
  | 'cloud-unavailable'
  | 'cloud-no-consent'
  | 'cloud-failed'
  | 'no-evidence';

export interface PipelineStage {
  stage: 'eco' | 'smart' | 'cloud';
  durationMs: number;
  detail?: string;
}

export interface RouteDecision {
  engine: EngineKind;
  requestedMode: EngineMode;
  reason: RouteReason;
  evidence: EvidenceBand;
  fallbackUsed: boolean;
  stages: PipelineStage[];
}

export interface EvidenceItem {
  achievement: MuseumAchievement;
  keywordScore: number;
  /** Share of the query's content terms found in this entry (0..1). */
  coverage: number;
  semanticScore?: number;
  fusedScore: number;
  matchedBy: Array<'keyword' | 'fuzzy' | 'semantic' | 'context' | 'hassaniya-bridge'>;
}

export interface CitedAchievement {
  id: string;
  title: string;
  year: number;
  status: AchievementStatus;
  route: string;
}

export interface NavigationAction {
  route: string;
  label: string;
  achievementId?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  language: SupportedLanguage;
  engine?: EngineKind;
  decision?: RouteDecision;
  latencyMs?: number;
  sources?: MuseumSource[];
  cited?: CitedAchievement[];
  navigation?: NavigationAction[];
  blocks?: AnswerBlock[];
  outcome?: AnswerOutcome;
  suggestions?: string[];
  isUncertain?: boolean;
  isError?: boolean;
  hassaniyaProvisional?: boolean;
}

/* ------------------------------------------------------------------ */
/* Offline, privacy, measurements                                      */
/* ------------------------------------------------------------------ */

export type OfflineReadiness =
  /** Still checking. */
  | 'checking'
  /** Knowledge is in memory but the page shell is not cached: a reload offline would fail. */
  | 'session-only'
  /** App shell cached by a Service Worker and knowledge available: reload works offline. */
  | 'ready'
  /** Same as `ready`, and the semantic model + embeddings are cached. */
  | 'ready-semantic';

export type SemanticPackState =
  | 'not-installed'
  | 'installing'
  | 'installed'
  | 'incompatible'
  | 'error';

export interface SemanticPackInfo {
  state: SemanticPackState;
  progress: number;
  /** Bytes actually found in Cache Storage for the model + embeddings (measured), or null. */
  cachedBytes: number | null;
  /** Download size announced by the manifest. */
  expectedBytes: number | null;
  modelId: string | null;
  error?: string;
}

export interface PrivacySettings {
  cloudConsent: boolean;
  speechConsent: boolean;
  saveHistory: boolean;
}

export type TextScale = 'md' | 'lg' | 'xl';

export interface Measured<T> {
  value: T | null;
  kind: 'measured' | 'declared' | 'unavailable';
}

export interface FrugalityMetrics {
  lastEngine: EngineKind | null;
  lastReason: RouteReason | null;
  lastLatencyMs: number | null;
  averageLatencyMs: number | null;
  queryCount: number;
  engineCounts: Record<EngineKind, number>;
  cloudRequestCount: number;
  offlineQueryCount: number;
  smartColdStartMs: number | null;
  knowledgeBytes: number;
  semanticPack: Measured<number>;
  storageUsedBytes: Measured<number>;
  networkTransferBytes: Measured<number>;
  /** Scripts and style sheets loaded from this origin (decoded bytes). */
  essentialBytes: Measured<number>;
  jsHeapBytes: Measured<number>;
}

/* ------------------------------------------------------------------ */
/* Integration                                                         */
/* ------------------------------------------------------------------ */

/**
 * Theme configuration. Colours normally come from the host's `--museum-*` CSS variables, which
 * the module inherits; these fields are for hosts that prefer props.
 */
export interface MuseAITheme {
  /**
   * `light` or `dark` when the host controls the theme (the visitor then gets no theme choice).
   * Leave undefined when the module runs on its own: the visitor chooses, default "same as device".
   */
  scheme?: 'light' | 'dark';
  background?: string;
  surface?: string;
  text?: string;
  mutedText?: string;
  border?: string;
  radius?: string;
  fontFamily?: string;
  /** @deprecated The charter has no assistant accent; kept so existing hosts keep compiling. Ignored. */
  accent?: string;
}

/** Visitor's own theme choice, used only when the host does not control the theme. */
export type SchemePreference = 'auto' | 'light' | 'dark';
export type VoiceRate = 'normal' | 'slow';

export interface MuseAIProviderProps {
  /** Museum content. Replace freely: engines never embed museum data. */
  knowledgeBase: HostMuseumRecord[];
  exhibitions?: MuseumExhibition[];
  /** Last year considered historical; later entries are imagined scenarios. Default 2026. */
  historicalCutoffYear?: number;
  defaultLanguage?: SupportedLanguage;
  /** Controlled language (optional). When set, the host owns the language. */
  language?: SupportedLanguage;
  onLanguageChange?: (language: SupportedLanguage) => void;
  defaultMode?: EngineMode;
  /** What the visitor is looking at (controlled by the host). */
  context?: MuseumContextState;
  /** Called with the achievement/exhibition route. The module never navigates by itself. */
  /**
   * For 2D museums `route` is the record's route. For 3D museums give records a `location`
   * (scene, layer, position…): it comes back in `target.location`, and `route` is the record id
   * when no route was provided.
   */
  onNavigate?: (route: string, target: NavigationTarget) => void;
  /** Base URL of the module's static assets (embeddings, manifest). Default `/muse-ai`. */
  assetBasePath?: string;
  /** Base URL of the optional Gemini gateway. `null` disables cloud entirely. Default `/api/ai`. */
  cloudEndpoint?: string | null;
  /** Where the embedding model is downloaded from. Default: Hugging Face Hub. */
  modelBaseUrl?: string;
  /** Prefix for IndexedDB and Cache Storage names. Default `muse-ai`. */
  storageNamespace?: string;
  /** Maps the host's category or exhibition ids to the five official domains (records may also carry `domain`). */
  domainMap?: Record<string, MuseumDomainId>;
  /** Extra synonym groups merged with the built-in vocabulary. */
  synonyms?: string[][];
  theme?: MuseAITheme;
  /**
   * Called when keyboard focus enters or leaves the guide. A 3D museum uses it to suspend its
   * movement controls while the visitor types (see docs/INTEGRATION.md).
   */
  onFocusChange?: (focused: boolean) => void;
  /** Replaces the welcome sentences (per language), e.g. for another museum. Defaults to the Musée de l'Humanité wording. */
  welcome?: { title?: LocalizedText; text?: LocalizedText };
  children: ReactNode;
}

export interface AskOptions {
  detailLevel?: DetailLevel;
  /** Anchor the question to a specific achievement (used by "Simplify"). */
  achievementId?: string;
  /** Guided discovery: list what the museum holds in this official domain. */
  domain?: MuseumDomainId;
  /** Guided visit: recommend from this exhibition (an id of the host's own data). */
  exhibitionId?: string;
}

export interface MuseAIContextValue {
  knowledge: MuseumKnowledge;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  mode: EngineMode;
  setMode: (mode: EngineMode) => void;
  detailLevel: DetailLevel;
  setDetailLevel: (level: DetailLevel) => void;
  textScale: TextScale;
  setTextScale: (scale: TextScale) => void;
  /** Effective scheme attribute: the host's when it controls the theme, else the visitor's choice. */
  scheme: SchemePreference;
  /** True when the host passed `theme.scheme`: the module then offers no theme choice. */
  schemeControlledByHost: boolean;
  setScheme: (scheme: SchemePreference) => void;
  voiceRate: VoiceRate;
  setVoiceRate: (rate: VoiceRate) => void;
  /** Last year the museum treats as history (the charter's temporal reference). */
  historicalCutoffYear: number;
  /** Host-provided welcome sentences, if any. */
  welcome?: { title?: LocalizedText; text?: LocalizedText };
  messages: ChatMessage[];
  isProcessing: boolean;
  ask: (query: string, options?: AskOptions) => Promise<void>;
  /** Asks the last question again (after an error or a cancelled answer). */
  retry: () => void;
  cancel: () => void;
  /** Real current activity, including voice. */
  activity: AssistantActivity;
  /** Reported by the voice controls so that the status line reflects listening and speaking. */
  setVoiceActivity: (activity: 'listening' | 'speaking' | null) => void;
  clearConversation: () => Promise<void>;
  navigate: (action: NavigationAction) => void;
  /** False when the host gave no `onNavigate`: navigation buttons are then hidden. */
  canNavigate: boolean;
  /** Localized label of a category or exhibition id. */
  categoryLabel: (id: string) => string;
  /** True when a real request to this origin succeeded recently (not just `navigator.onLine`). */
  isOnline: boolean;
  offlineReadiness: OfflineReadiness;
  refreshStatus: () => Promise<void>;
  cloudConfigured: boolean;
  cloudEnabled: boolean;
  semanticPack: SemanticPackInfo;
  installSemanticPack: () => Promise<void>;
  cancelSemanticInstall: () => void;
  removeSemanticPack: () => Promise<void>;
  privacy: PrivacySettings;
  updatePrivacy: (patch: Partial<PrivacySettings>) => void;
  clearLocalData: () => Promise<void>;
  metrics: FrugalityMetrics;
  context: MuseumContextState;
  theme?: MuseAITheme;
  isFloatingOpen: boolean;
  setFloatingOpen: (open: boolean) => void;
  /** Reported by the assistant's root element; forwarded to the host's `onFocusChange`. */
  reportFocus: (focused: boolean) => void;
  /** Last destination handed to the host's `onNavigate`, shown as a short confirmation. */
  lastNavigation: { label: string; at: number } | null;
  t: (key: string, vars?: Record<string, string | number>) => string;
}
