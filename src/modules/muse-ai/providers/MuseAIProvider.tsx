import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { adaptMuseumData, pickText } from '../adapters/museumAdapter';
import { emptyConversation, updateConversation, type ConversationState } from '../core/context/conversationState';
import { checkCloudHealth, clearCloudCache } from '../core/engines/cloud/cloudEngine';
import { PassageStore } from '../core/engines/eco/passages';
import { SEMANTIC_MODEL } from '../core/engines/smart/modelConfig';
import { SmartEngineClient, SmartEngineError } from '../core/engines/smart/smartEngine';
import { CategoryLexicon } from '../core/nlp/categoryLexicon';
import { MuseumKeywordIndex } from '../core/retrieval/keywordIndex';
import { routeQuery } from '../core/router/adaptiveRouter';
import { translate } from '../i18n';
import {
  declared,
  initialMetrics,
  measureJsHeap,
  measureEssentialBytes, measureNetworkTransfer,
  measureStorage,
  measured,
  readDeviceMemoryGB,
  recordQuery,
} from '../monitoring/metricsStore';
import { probeConnectivity } from '../offline/connectivity';
import { computeReadiness } from '../offline/readiness';
import { KeyValueStore } from '../storage/kv';
import type {
  AskOptions,
  AssistantActivity,
  ChatMessage,
  DetailLevel,
  EngineMode,
  FrugalityMetrics,
  MuseAIContextValue,
  MuseAIProviderProps,
  MuseumContextState,
  NavigationAction,
  OfflineReadiness,
  PrivacySettings,
  ProcessingStage,
  SemanticPackInfo,
  SchemePreference,
  SupportedLanguage,
  TextScale,
  VoiceRate,
} from '../types';
import { MuseAIContext } from './MuseAIContext';

const DEFAULT_PRIVACY: PrivacySettings = { cloudConsent: false, speechConsent: false, saveHistory: true };
const HISTORY_LIMIT = 40;
const EMPTY_CONTEXT: MuseumContextState = {};

interface StoredPreferences {
  language?: SupportedLanguage;
  mode?: EngineMode;
  detailLevel?: DetailLevel;
  textScale?: TextScale;
  privacy?: PrivacySettings;
  scheme?: SchemePreference;
  voiceRate?: VoiceRate;
}

const withSlash = (path: string): string => (path.endsWith('/') ? path : `${path}/`);
let messageCounter = 0;
const nextId = (prefix: string): string => `${prefix}-${Date.now().toString(36)}-${(messageCounter++).toString(36)}`;

/**
 * Holds the single shared state of MUSE AI: knowledge, engines, conversation, preferences
 * and measurements. Mount it once; every <MuseAssistant /> and <FloatingAssistant /> below it
 * shares the same conversation and the same model instance.
 */
export const MuseAIProvider: React.FC<MuseAIProviderProps> = ({
  knowledgeBase,
  exhibitions,
  historicalCutoffYear,
  defaultLanguage = 'fr',
  language: controlledLanguage,
  onLanguageChange,
  defaultMode = 'auto',
  context = EMPTY_CONTEXT,
  onNavigate,
  onFocusChange,
  assetBasePath = '/muse-ai',
  cloudEndpoint = '/api/ai',
  modelBaseUrl,
  storageNamespace = 'muse-ai',
  synonyms,
  domainMap,
  welcome,
  theme,
  children,
}) => {
  const assetBaseUrl = withSlash(assetBasePath);
  const endpoint = cloudEndpoint ? cloudEndpoint.replace(/\/$/, '') : null;

  const knowledge = useMemo(
    () => adaptMuseumData(knowledgeBase, { exhibitions, historicalCutoffYear, domainMap }),
    [knowledgeBase, exhibitions, historicalCutoffYear, domainMap],
  );
  const index = useMemo(() => new MuseumKeywordIndex(knowledge.achievements, synonyms), [knowledge, synonyms]);
  const lexicon = useMemo(() => new CategoryLexicon(knowledge), [knowledge]);
  const passages = useMemo(() => new PassageStore(knowledge), [knowledge]);
  const store = useMemo(() => new KeyValueStore(`${storageNamespace}-db`), [storageNamespace]);
  const smart = useMemo(
    () => new SmartEngineClient({ assetBaseUrl, cacheNamespace: storageNamespace, modelBaseUrl }),
    [assetBaseUrl, storageNamespace, modelBaseUrl],
  );
  useEffect(() => () => smart.cancel(), [smart]);

  const [internalLanguage, setInternalLanguage] = useState<SupportedLanguage>(defaultLanguage);
  const language = controlledLanguage ?? internalLanguage;
  const [mode, setMode] = useState<EngineMode>(defaultMode);
  const [detailLevel, setDetailLevel] = useState<DetailLevel>('standard');
  const [textScale, setTextScale] = useState<TextScale>('md');
  // Theme: the host's when it passes `theme.scheme`; otherwise the visitor's own choice.
  const [schemePreference, setScheme] = useState<SchemePreference>('auto');
  const [voiceRate, setVoiceRate] = useState<VoiceRate>('normal');
  const [privacy, setPrivacy] = useState<PrivacySettings>(DEFAULT_PRIVACY);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  const [offlineReadiness, setOfflineReadiness] = useState<OfflineReadiness>('checking');
  const [cloudConfigured, setCloudConfigured] = useState(false);
  const [semanticPack, setSemanticPack] = useState<SemanticPackInfo>({
    state: 'not-installed',
    progress: 0,
    cachedBytes: null,
    expectedBytes: SEMANTIC_MODEL.downloadBytes,
    modelId: SEMANTIC_MODEL.modelId,
  });
  const [metrics, setMetrics] = useState<FrugalityMetrics>(() => initialMetrics(knowledge.bytes));
  const [isFloatingOpen, setFloatingOpen] = useState(false);
  const [lastNavigation, setLastNavigation] = useState<{ label: string; at: number } | null>(null);
  const focusedRef = useRef(false);
  const onFocusChangeRef = useRef(onFocusChange);
  onFocusChangeRef.current = onFocusChange;
  const reportFocus = useCallback((focused: boolean) => {
    if (focusedRef.current === focused) return;
    focusedRef.current = focused;
    onFocusChangeRef.current?.(focused);
  }, []);
  const [hydrated, setHydrated] = useState(false);
  const [stage, setStage] = useState<ProcessingStage | null>(null);
  const [voiceActivity, setVoiceActivity] = useState<'listening' | 'speaking' | null>(null);
  /** Compact conversation memory: entry ids and last intent only, kept in memory for this session. */
  const conversationRef = useRef<ConversationState>(emptyConversation());
  const lastQuestionRef = useRef<{ query: string; options?: AskOptions } | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => translate(language, key, vars),
    [language],
  );

  const setLanguage = useCallback(
    (lang: SupportedLanguage) => {
      setInternalLanguage(lang);
      onLanguageChange?.(lang);
    },
    [onLanguageChange],
  );

  /* ---------- Restore preferences and conversation (IndexedDB) ---------- */
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const prefs = await store.get<StoredPreferences>('preferences');
      const history = await store.get<ChatMessage[]>('conversation');
      if (cancelled) return;
      if (prefs?.language) setInternalLanguage(prefs.language);
      if (prefs?.mode) setMode(prefs.mode);
      if (prefs?.detailLevel) setDetailLevel(prefs.detailLevel);
      if (prefs?.textScale) setTextScale(prefs.textScale);
      if (prefs?.scheme) setScheme(prefs.scheme);
      if (prefs?.voiceRate) setVoiceRate(prefs.voiceRate);
      const restoredPrivacy = { ...DEFAULT_PRIVACY, ...prefs?.privacy };
      setPrivacy(restoredPrivacy);
      if (restoredPrivacy.saveHistory && Array.isArray(history)) {
        setMessages(history);
        // Rebuild the conversation focus from the restored answers.
        for (const message of history) {
          if (message.role !== 'assistant' || !message.cited?.length) continue;
          conversationRef.current = updateConversation(conversationRef.current, {
            citedIds: message.cited.map((c) => c.id),
            singleTopic: message.cited.length === 1,
          });
        }
      }
      setHydrated(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [store]);

  useEffect(() => {
    if (!hydrated) return;
    void store.set('preferences', { language: internalLanguage, mode, detailLevel, textScale, privacy, scheme: schemePreference, voiceRate });
  }, [hydrated, store, internalLanguage, mode, detailLevel, textScale, privacy, schemePreference, voiceRate]);

  useEffect(() => {
    if (!hydrated) return;
    if (privacy.saveHistory && messages.length > 0) void store.set('conversation', messages.slice(-HISTORY_LIMIT));
    else void store.delete('conversation');
  }, [hydrated, store, messages, privacy.saveHistory]);

  useEffect(() => {
    setMetrics((prev) => ({ ...prev, knowledgeBytes: knowledge.bytes }));
  }, [knowledge.bytes]);

  /* ---------- Connectivity, offline readiness, cloud availability ---------- */
  const refreshStatus = useCallback(async () => {
    const online = await probeConnectivity(`${assetBaseUrl}embeddings/embeddings-manifest.json`);
    setIsOnline(online);
    setCloudConfigured(online && endpoint ? (await checkCloudHealth(endpoint)).configured : false);

    const { readiness, semantic } = await computeReadiness(smart.modelCacheName, smart.semanticCacheName);
    setOfflineReadiness(readiness);
    setSemanticPack((prev) => {
      if (prev.state === 'installing') return prev;
      if (semantic.complete) return { ...prev, state: 'installed', progress: 100, cachedBytes: semantic.bytes, error: undefined };
      if (prev.state === 'installed') return { ...prev, state: 'not-installed', progress: 0, cachedBytes: null };
      return prev;
    });
    const storage = await measureStorage();
    setMetrics((prev) => ({
      ...prev,
      semanticPack: semantic.complete ? measured(semantic.bytes) : declared(SEMANTIC_MODEL.downloadBytes),
      storageUsedBytes: storage,
      networkTransferBytes: measureNetworkTransfer(),
      essentialBytes: measureEssentialBytes(),
      jsHeapBytes: measureJsHeap(),
      smartColdStartMs: smart.getColdStartMs() ?? prev.smartColdStartMs,
    }));
  }, [assetBaseUrl, endpoint, smart]);

  useEffect(() => {
    void refreshStatus();
    const onChange = () => void refreshStatus();
    window.addEventListener('online', onChange);
    window.addEventListener('offline', onChange);
    // The host's Service Worker may finish caching after we mount: re-check once it takes control.
    navigator.serviceWorker?.addEventListener('controllerchange', onChange);
    return () => {
      window.removeEventListener('online', onChange);
      window.removeEventListener('offline', onChange);
      navigator.serviceWorker?.removeEventListener('controllerchange', onChange);
    };
  }, [refreshStatus]);

  /* ---------- Asking ---------- */
  const ask = useCallback(
    async (rawQuery: string, options?: AskOptions) => {
      const query = rawQuery.trim().slice(0, 500);
      if (!query) return;
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      lastQuestionRef.current = { query, options };
      setMessages((prev) => [
        ...prev,
        { id: nextId('u'), role: 'user', content: query, timestamp: Date.now(), language },
      ]);
      setIsProcessing(true);

      try {
        const deviceMemory = readDeviceMemoryGB();
        const answer = await routeQuery({
          query,
          language,
          detailLevel: options?.detailLevel ?? detailLevel,
          knowledge,
          index,
          lexicon,
          context,
          conversation: conversationRef.current,
          lastCitedIds: conversationRef.current.lastCitedIds,
          passages,
          anchorId: options?.achievementId,
          guide:
            options?.domain || options?.exhibitionId
              ? { domain: options.domain, domainLabel: options.domain ? t(`domain.${options.domain}`) : undefined, exhibitionId: options.exhibitionId }
              : undefined,
          mode,
          smart,
          smartInstalled: semanticPack.state === 'installed',
          lowEndDevice: deviceMemory !== null && deviceMemory <= 2,
          cloud: { endpoint, configured: cloudConfigured, consent: privacy.cloudConsent, online: isOnline },
          signal: controller.signal,
          onStage: setStage,
        });
        if (controller.signal.aborted) return;
        conversationRef.current = updateConversation(conversationRef.current, {
          citedIds: answer.cited.map((a) => a.id),
          category: answer.cited[0]?.category,
          intent: answer.result.intent,
          singleTopic: answer.usedCloud ? answer.cited.length === 1 : answer.result.singleTopic,
        });

        const lang = answer.result.language;
        setMessages((prev) => [
          ...prev,
          {
            id: nextId('a'),
            role: 'assistant',
            content: answer.text,
            timestamp: Date.now(),
            language: lang,
            engine: answer.engine,
            decision: answer.decision,
            latencyMs: answer.totalMs,
            sources: answer.sources,
            cited: answer.cited.map((a) => ({
              id: a.id,
              title: a.title[lang] ?? a.title[lang === 'mey' ? 'ar' : 'fr'] ?? Object.values(a.title)[0] ?? a.id,
              year: a.year,
              status: a.status,
              route: a.route,
            })),
            navigation: answer.navigation,
            blocks: answer.blocks,
            outcome: answer.result.outcome,
            suggestions: answer.result.suggestions,
            isUncertain: answer.result.isUncertain,
            hassaniyaProvisional: answer.result.hassaniyaProvisional,
          },
        ]);
        setMetrics((prev) => ({
          ...recordQuery(prev, {
            engine: answer.engine,
            reason: answer.decision.reason,
            latencyMs: answer.totalMs,
            offline: !isOnline || (typeof navigator !== 'undefined' && navigator.onLine === false),
            usedCloud: answer.usedCloud,
          }),
          smartColdStartMs: smart.getColdStartMs() ?? prev.smartColdStartMs,
          networkTransferBytes: measureNetworkTransfer(),
      essentialBytes: measureEssentialBytes(),
          jsHeapBytes: measureJsHeap(),
        }));
        if (answer.decision.reason === 'cloud-failed') void refreshStatus();
      } catch {
        if (!controller.signal.aborted) {
          setMessages((prev) => [
            ...prev,
            {
              id: nextId('e'),
              role: 'assistant',
              content: translate(language, 'chat.error'),
              timestamp: Date.now(),
              language,
              isError: true,
            },
          ]);
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
          setIsProcessing(false);
          setStage(null);
        }
      }
    },
    [language, detailLevel, knowledge, index, lexicon, passages, context, mode, smart, semanticPack.state, endpoint, cloudConfigured, privacy.cloudConsent, isOnline, refreshStatus, t],
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsProcessing(false);
    setStage(null);
  }, []);

  const retry = useCallback(() => {
    const last = lastQuestionRef.current;
    if (!last) return;
    // Drop the failed exchange, then ask again.
    setMessages((prev) => {
      const lastUser = prev.map((m) => m.role).lastIndexOf('user');
      return lastUser >= 0 ? prev.slice(0, lastUser) : prev;
    });
    void ask(last.query, last.options);
  }, [ask]);

  const clearConversation = useCallback(async () => {
    cancel();
    setMessages([]);
    conversationRef.current = emptyConversation();
    await store.delete('conversation');
  }, [cancel, store]);

  const navigate = useCallback(
    (action: NavigationAction) => {
      if (!onNavigate) return;
      // The confirmation shown to the visitor clears itself after a few seconds.
      const announce = (label: string) => {
        const at = Date.now();
        setLastNavigation({ label, at });
        window.setTimeout(() => setLastNavigation((current) => (current?.at === at ? null : current)), 6000);
      };
      // Only routes that belong to the current museum knowledge are ever handed to the host.
      const achievement = action.achievementId ? knowledge.byId.get(action.achievementId) : undefined;
      const exhibition = knowledge.exhibitions.find((e) => e.route && e.route === action.route);
      if (achievement && achievement.route === action.route) {
        onNavigate(action.route, {
          achievementId: achievement.id,
          exhibitionId: achievement.exhibitionId,
          domain: achievement.domain,
          year: achievement.year,
          scene: typeof achievement.location?.scene === 'string' ? achievement.location.scene : undefined,
          location: achievement.location,
        });
        announce(pickText(achievement.title, language));
      } else if (exhibition) {
        onNavigate(action.route, {
          exhibitionId: exhibition.id,
          domain: exhibition.domain,
          scene: typeof exhibition.location?.scene === 'string' ? exhibition.location.scene : undefined,
          location: exhibition.location,
        });
        announce(lexicon.label(exhibition.id, language));
      } else {
        return;
      }
      setFloatingOpen(false);
    },
    [knowledge, onNavigate, language, lexicon],
  );

  /* ---------- Optional semantic pack ---------- */
  const installSemanticPack = useCallback(async () => {
    const files = new Map<string, { loaded: number; total: number }>();
    smart.onProgress = (loaded, total) => {
      files.set(String(total), { loaded, total });
      let sumLoaded = 0;
      let sumTotal = 0;
      for (const f of files.values()) {
        sumLoaded += f.loaded;
        sumTotal += f.total;
      }
      const progress = Math.min(99, Math.round((sumLoaded / Math.max(sumTotal, SEMANTIC_MODEL.downloadBytes)) * 100));
      setSemanticPack((prev) => (prev.state === 'installing' ? { ...prev, progress } : prev));
    };
    setSemanticPack((prev) => ({ ...prev, state: 'installing', progress: 0, error: undefined }));
    try {
      const coldStartMs = await smart.initialize(knowledge);
      const { readiness, semantic } = await computeReadiness(smart.modelCacheName, smart.semanticCacheName);
      setOfflineReadiness(readiness);
      setSemanticPack((prev) => ({ ...prev, state: 'installed', progress: 100, cachedBytes: semantic.bytes }));
      setMetrics((prev) => ({ ...prev, smartColdStartMs: coldStartMs, semanticPack: measured(semantic.bytes) }));
    } catch (err) {
      const code = err instanceof SmartEngineError ? err.code : 'worker';
      if (code === 'cancelled') {
        setSemanticPack((prev) => ({ ...prev, state: 'not-installed', progress: 0 }));
      } else {
        setSemanticPack((prev) => ({
          ...prev,
          state: code === 'incompatible-embeddings' ? 'incompatible' : 'error',
          progress: 0,
          error: err instanceof Error ? err.message : undefined,
        }));
      }
    } finally {
      smart.onProgress = null;
    }
  }, [smart, knowledge]);

  const cancelSemanticInstall = useCallback(() => smart.cancel(), [smart]);

  const removeSemanticPack = useCallback(async () => {
    await smart.uninstall();
    setSemanticPack((prev) => ({ ...prev, state: 'not-installed', progress: 0, cachedBytes: null, error: undefined }));
    await refreshStatus();
  }, [smart, refreshStatus]);

  const updatePrivacy = useCallback((patch: Partial<PrivacySettings>) => {
    setPrivacy((prev) => ({ ...prev, ...patch }));
  }, []);

  /** Erases everything MUSE AI stored on this device — and nothing belonging to the host app. */
  const clearLocalData = useCallback(async () => {
    cancel();
    setMessages([]);
    conversationRef.current = emptyConversation();
    setPrivacy(DEFAULT_PRIVACY);
    setMode(defaultMode);
    setDetailLevel('standard');
    setTextScale('md');
    clearCloudCache();
    await store.clear();
    await smart.uninstall();
    setSemanticPack((prev) => ({ ...prev, state: 'not-installed', progress: 0, cachedBytes: null, error: undefined }));
    setMetrics(initialMetrics(knowledge.bytes));
    await refreshStatus();
  }, [cancel, defaultMode, store, smart, knowledge.bytes, refreshStatus]);

  const lastMessage = messages[messages.length - 1];
  const activity: AssistantActivity = voiceActivity === 'listening'
    ? 'listening'
    : stage === 'semantic' || stage === 'cloud'
      ? stage
      : isProcessing
        ? 'searching'
        : voiceActivity === 'speaking'
          ? 'speaking'
          : lastMessage?.isError
            ? 'error'
            : !isOnline
              ? 'offline'
              : 'idle';

  const value: MuseAIContextValue = {
    knowledge,
    language,
    setLanguage,
    mode,
    setMode,
    detailLevel,
    setDetailLevel,
    textScale,
    scheme: theme?.scheme ?? schemePreference,
    schemeControlledByHost: Boolean(theme?.scheme),
    setScheme,
    voiceRate,
    setVoiceRate,
    historicalCutoffYear: historicalCutoffYear ?? 2026,
    welcome,
    setTextScale,
    messages,
    isProcessing,
    ask,
    retry,
    cancel,
    activity,
    setVoiceActivity,
    clearConversation,
    navigate,
    canNavigate: Boolean(onNavigate),
    lastNavigation,
    reportFocus,
    isOnline,
    offlineReadiness,
    refreshStatus,
    cloudConfigured,
    cloudEnabled: endpoint !== null,
    semanticPack,
    installSemanticPack,
    cancelSemanticInstall,
    removeSemanticPack,
    privacy,
    updatePrivacy,
    clearLocalData,
    metrics,
    context,
    categoryLabel: (id: string) => lexicon.label(id, language),
    theme,
    isFloatingOpen,
    setFloatingOpen,
    t,
  };

  return <MuseAIContext.Provider value={value}>{children}</MuseAIContext.Provider>;
};
