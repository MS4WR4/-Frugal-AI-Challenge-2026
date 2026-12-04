import type {
  AnswerBlock,
  EngineKind,
  EngineMode,
  MuseumAchievement,
  MuseumSource,
  NavigationAction,
  PipelineStage,
  ProcessingStage,
  RouteDecision,
  RouteReason,
} from '../../types';
import { pickText } from '../../adapters/museumAdapter';
import { runCloudEngine } from '../engines/cloud/cloudEngine';
import { runEcoEngine, type EngineRequest, type EngineResult } from '../engines/eco/ecoEngine';
import { tpl } from '../engines/eco/templates';
import type { SmartEngineClient } from '../engines/smart/smartEngine';

export interface RouterRequest extends EngineRequest {
  mode: EngineMode;
  smart: SmartEngineClient | null;
  /** The semantic pack is installed on this device (model cached). */
  smartInstalled: boolean;
  /** Device reports very little memory: neural inference is skipped in automatic mode. */
  lowEndDevice: boolean;
  cloud: {
    endpoint: string | null;
    /** Gateway answered its health check and has credentials. */
    configured: boolean;
    /** Visitor explicitly allowed cloud processing. */
    consent: boolean;
    /** Last real connectivity probe succeeded. */
    online: boolean;
  };
  signal?: AbortSignal;
  /** Called when a real processing stage begins (drives the interface's status and orb). */
  onStage?: (stage: ProcessingStage) => void;
}

export interface RoutedAnswer {
  engine: EngineKind;
  decision: RouteDecision;
  result: EngineResult;
  text: string;
  blocks: AnswerBlock[];
  cited: MuseumAchievement[];
  sources: MuseumSource[];
  navigation: NavigationAction[];
  totalMs: number;
  usedCloud: boolean;
}

const now = (): number => (typeof performance !== 'undefined' ? performance.now() : Date.now());
const ms = (start: number): number => Math.max(0.1, Math.round((now() - start) * 10) / 10);

/**
 * Adaptive Intelligence Router: always starts with the cheapest engine and only escalates
 * when that would add value AND is possible AND is allowed.
 *
 *   Eco (lexical, instant)  ->  Smart (local neural, if installed)  ->  Cloud (Gemini, if consented)
 *
 * Every decision is recorded with a reason code so it can be shown to the visitor.
 */
export async function routeQuery(req: RouterRequest): Promise<RoutedAnswer> {
  const started = now();
  const stages: PipelineStage[] = [];
  let reason: RouteReason;
  let fallbackUsed = false;

  /* 1. Eco: always. */
  const ecoStart = now();
  req.onStage?.('searching');
  // In Eco the request carries no semantic ranking: nothing neural runs, nothing leaves the device.
  let best = runEcoEngine({ ...req, semantic: undefined });
  const t = best.timings;
  stages.push({
    stage: 'eco',
    durationMs: ms(ecoStart),
    detail: `intent=${best.intent}, evidence=${best.lexicalBand}, understand=${t.understandMs}ms, retrieve=${t.retrieveMs}ms, compose=${t.composeMs}ms`,
  });
  let engine: EngineKind = 'eco';
  reason = req.mode === 'eco' ? 'eco-forced' : 'eco-sufficient';

  /* 2. Smart: when words alone were not conclusive (or the visitor prefers it). */
  const hasTopic = best.analysis.contentTerms.length > 0 && !best.isStructured && best.intent !== 'greeting';
  const ecoConclusive = best.lexicalBand === 'strong';
  const wantSmart = req.mode !== 'eco' && hasTopic && !req.anchorId && !req.guide && (req.mode === 'smart' || !ecoConclusive);
  if (wantSmart) {
    if (!req.smart || !req.smartInstalled) {
      reason = 'eco-no-model';
      fallbackUsed = req.mode === 'smart';
    } else if (req.lowEndDevice && req.mode !== 'smart') {
      reason = 'eco-low-device';
    } else if (!req.signal?.aborted) {
      const smartStart = now();
      req.onStage?.('semantic');
      try {
        const smart = await req.smart.query(req);
        stages.push({
          stage: 'smart',
          durationMs: ms(smartStart),
          detail: `top=${smart.semantic.signal.topScore.toFixed(3)}, gap=${smart.semantic.signal.gap.toFixed(3)}`,
        });
        best = smart;
        engine = 'smart';
        reason = req.mode === 'smart' ? 'smart-preferred' : 'smart-semantic';
      } catch (err) {
        stages.push({ stage: 'smart', durationMs: ms(smartStart), detail: err instanceof Error ? err.message : 'error' });
        reason = 'eco-smart-failed';
        fallbackUsed = true;
      }
    }
  }

  let text = best.text;
  let blocks = best.blocks;
  let cited = best.cited;
  let usedCloud = false;

  /* 3. Cloud: only to rephrase evidence we already hold, never to find facts. */
  const groundable = cited.length > 0 && !best.isStructured && (best.band === 'strong' || best.band === 'moderate');
  const wantCloud = groundable && (req.mode === 'cloud' || (req.mode === 'auto' && best.isComplex && req.cloud.consent));
  if (wantCloud && !req.signal?.aborted) {
    if (!req.cloud.consent) {
      reason = 'cloud-no-consent';
      fallbackUsed = true;
    } else if (!req.cloud.endpoint || !req.cloud.configured || !req.cloud.online) {
      reason = 'cloud-unavailable';
      fallbackUsed = req.mode === 'cloud';
    } else {
      const cloudStart = now();
      req.onStage?.('cloud');
      try {
        const cloud = await runCloudEngine({
          endpoint: req.cloud.endpoint,
          question: req.query,
          language: best.language,
          detailLevel: req.detailLevel,
          evidence: cited,
          signal: req.signal,
        });
        stages.push({ stage: 'cloud', durationMs: ms(cloudStart), detail: `cited=${cloud.cited.length}` });
        cited = cloud.cited;
        // The generated text is plain text; the labels below are re-added by the module itself,
        // never left to the model.
        blocks = [{ type: 'lead', text: cloud.text }];
        if (cited.some((a) => a.status === 'future-scenario')) blocks.push({ type: 'note', tone: 'future', text: tpl(best.language, 'futureNotice') });
        if (best.language === 'mey') blocks.push({ type: 'note', tone: 'info', text: tpl('mey', 'hassaniyaNote') });
        text = blocks.map((b) => ('text' in b ? b.text : '')).join('\n\n');
        engine = 'cloud';
        reason = 'cloud-enhanced';
        usedCloud = true;
      } catch (err) {
        stages.push({ stage: 'cloud', durationMs: ms(cloudStart), detail: err instanceof Error ? err.message : 'error' });
        reason = 'cloud-failed';
        fallbackUsed = true;
      }
    }
  }

  // Nothing in the museum matches: say exactly that, whatever engine was attempted.
  const declined = best.outcome === 'out-of-scope' || best.outcome === 'insufficient';
  if (declined && best.band === 'none' && req.mode !== 'eco' && reason !== 'eco-smart-failed') {
    reason = 'no-evidence';
    fallbackUsed = false;
  }

  const citedIds = new Set(cited.map((a) => a.id));
  const sources = usedCloud
    ? best.sources.filter((s) => cited.some((a) => a.sources.some((x) => x.id === s.id)))
    : best.sources;
  const navigation = usedCloud
    ? cited.slice(0, 3).map((a) => ({
        route: a.route,
        label: tpl(best.language, 'open', { title: pickText(a.title, best.language) }),
        achievementId: a.id,
      }))
    : best.navigation.filter((n) => !n.achievementId || citedIds.has(n.achievementId));

  const decision: RouteDecision = {
    engine,
    requestedMode: req.mode,
    reason,
    evidence: best.band,
    fallbackUsed,
    stages,
  };
  return { engine, decision, result: best, text, blocks, cited, sources, navigation, totalMs: ms(started), usedCloud };
}
