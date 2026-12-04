/**
 * MUSE — public integration API.
 * Import only from this file; everything else is internal and may change.
 */
export { MuseAIProvider } from './providers/MuseAIProvider';
export { MuseAssistant, type MuseAssistantProps } from './components/MuseAssistant';
export { FloatingAssistant, type FloatingAssistantProps } from './components/FloatingAssistant';
export { useMuseAI } from './hooks/useMuseAI';
export { adaptMuseumData, pickText, type MuseumAdapterOptions } from './adapters/museumAdapter';
export { SEMANTIC_MODEL } from './core/engines/smart/modelConfig';
export { MUSEUM_DOMAINS } from './types';
export type {
  AchievementStatus,
  AnswerBlock,
  AnswerEntryRef,
  AnswerOutcome,
  AskOptions,
  AssistantActivity,
  ChatMessage,
  DetailLevel,
  EngineKind,
  EngineMode,
  FrugalityMetrics,
  HostMuseumRecord,
  LocalizedKeywords,
  LocalizedText,
  MuseAIContextValue,
  MuseAIProviderProps,
  MuseAITheme,
  MuseumAchievement,
  MuseumContextState,
  MuseumDomainId,
  MuseumExhibition,
  MuseumKnowledge,
  MuseumLocation,
  MuseumSource,
  NavigationAction,
  NavigationTarget,
  OfflineReadiness,
  PrivacySettings,
  RouteDecision,
  SchemePreference,
  SupportedLanguage,
  VoiceRate,
} from './types';
