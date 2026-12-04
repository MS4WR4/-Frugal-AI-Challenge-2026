import { afterEach, describe, expect, it, vi } from 'vitest';
import { clearCloudCache } from '../../src/modules/muse-ai/core/engines/cloud/cloudEngine';
import { runEcoEngine } from '../../src/modules/muse-ai/core/engines/eco/ecoEngine';
import type { SmartEngineClient } from '../../src/modules/muse-ai/core/engines/smart/smartEngine';
import { routeQuery, type RouterRequest } from '../../src/modules/muse-ai/core/router/adaptiveRouter';
import { buildEngine } from '../helpers/fixtures';

const { request } = buildEngine();
const noCloud = { endpoint: null, configured: false, consent: false, online: true };
const cloudReady = { endpoint: '/api/ai', configured: true, consent: true, online: true };

/** Fake Smart client: returns a fixed semantic ranking, like the real one would. */
function fakeSmart(topId: string, opts: { fail?: boolean } = {}): SmartEngineClient {
  return {
    query: vi.fn(async (req) => {
      if (opts.fail) throw new Error('worker crashed');
      const semantic = { hits: [{ id: topId, score: 0.9 }, { id: 'ach-2008-lhc', score: 0.8 }], signal: { topScore: 0.9, gap: 0.1, zScore: 4 } };
      return { ...runEcoEngine({ ...req, semantic }), semantic };
    }),
  } as unknown as SmartEngineClient;
}

const route = (query: string, extra: Partial<RouterRequest> = {}) =>
  routeQuery({ ...request(query), mode: 'auto', smart: null, smartInstalled: false, lowEndDevice: false, cloud: noCloud, ...extra });

afterEach(() => {
  vi.unstubAllGlobals();
  clearCloudCache();
});

describe('Adaptive Intelligence Router', () => {
  it('stays on Eco when lexical evidence is strong, even if Smart is installed', async () => {
    const smart = fakeSmart('ach-2021-jwst');
    const a = await route('télescope James Webb', { smart, smartInstalled: true });
    expect(a.engine).toBe('eco');
    expect(a.decision.reason).toBe('eco-sufficient');
    expect(smart.query).not.toHaveBeenCalled();
  });

  it('never calls Smart or cloud for structured questions', async () => {
    const smart = fakeSmart('ach-2021-jwst');
    const a = await route("Que s'est-il passé en 2012 ?", { smart, smartInstalled: true, mode: 'cloud', cloud: cloudReady });
    expect(a.engine).toBe('eco');
    expect(smart.query).not.toHaveBeenCalled();
  });

  it('escalates to Smart when words are not conclusive', async () => {
    const a = await route('How did engineers make seawater drinkable along dry desert coasts?', {
      language: 'en',
      smart: fakeSmart('ach-2010-clean-water-tech'),
      smartInstalled: true,
    });
    expect(a.engine).toBe('smart');
    expect(a.decision.reason).toBe('smart-semantic');
    expect(a.cited[0]?.id).toBe('ach-2010-clean-water-tech');
    expect(a.decision.stages.map((s) => s.stage)).toEqual(['eco', 'smart']);
  });

  it('explains that the model is missing when Smart would have helped', async () => {
    const a = await route("Quelle invention a rendu l'eau de mer potable à moindre coût énergétique ?");
    expect(a.engine).toBe('eco');
    expect(a.decision.reason).toBe('eco-no-model');
  });

  it('spares low-memory devices in automatic mode', async () => {
    const smart = fakeSmart('ach-2010-clean-water-tech');
    const a = await route("Quelle invention a rendu l'eau de mer potable à moindre coût énergétique ?", { smart, smartInstalled: true, lowEndDevice: true });
    expect(a.decision.reason).toBe('eco-low-device');
    expect(smart.query).not.toHaveBeenCalled();
  });

  it('falls back to Eco when the local model fails', async () => {
    const a = await route("Quelle invention a rendu l'eau de mer potable à moindre coût énergétique ?", { smart: fakeSmart('x', { fail: true }), smartInstalled: true });
    expect(a.engine).toBe('eco');
    expect(a.decision.reason).toBe('eco-smart-failed');
    expect(a.decision.fallbackUsed).toBe(true);
  });

  it('respects Eco-only mode', async () => {
    const smart = fakeSmart('ach-2010-clean-water-tech');
    const a = await route('seawater drinkable', { mode: 'eco', smart, smartInstalled: true, cloud: cloudReady });
    expect(a.decision.reason).toBe('eco-forced');
    expect(smart.query).not.toHaveBeenCalled();
  });

  it('never calls the cloud without consent', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const a = await route('télescope James Webb', { mode: 'cloud', cloud: { ...cloudReady, consent: false } });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(a.engine).toBe('eco');
    expect(a.decision.reason).toBe('cloud-no-consent');
  });

  it('never calls the cloud when there is no museum evidence', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const a = await route('Quel temps fait-il demain ?', { mode: 'cloud', cloud: cloudReady });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(a.decision.reason).toBe('no-evidence');
    expect(a.result.isUncertain).toBe(true);
  });

  it('sends only the question and entry ids, and validates what comes back', async () => {
    const fetchMock = vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body));
      expect(Object.keys(body).sort()).toEqual(['achievementIds', 'detailLevel', 'language', 'question']);
      return new Response(JSON.stringify({ answer: 'Synthèse <b>Gemini</b>', citedAchievementIds: ['ach-2021-jwst', 'invented-id'] }), { status: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);
    const a = await route('télescope James Webb', { mode: 'cloud', cloud: cloudReady });
    expect(a.engine).toBe('cloud');
    expect(a.usedCloud).toBe(true);
    expect(a.cited.map((c) => c.id)).toEqual(['ach-2021-jwst']);
    expect(a.sources.length).toBeGreaterThan(0);
  });

  it('re-labels imagined scenarios itself after a cloud answer', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ answer: 'Texte.', citedAchievementIds: ['ach-2046-knowledge-commons'] }), { status: 200 })));
    const a = await route('bibliothèques civiques universelles 2046', { mode: 'cloud', cloud: cloudReady });
    expect(a.text).toContain('Futur imaginé');
  });

  it.each([
    ['HTTP error', async () => new Response('{}', { status: 502 })],
    ['malformed body', async () => new Response('{"oops":true}', { status: 200 })],
    ['network failure', async () => Promise.reject(new TypeError('Failed to fetch'))],
  ])('falls back to the local answer on cloud %s', async (_name, impl) => {
    vi.stubGlobal('fetch', vi.fn(impl as () => Promise<Response>));
    const a = await route('télescope James Webb', { mode: 'cloud', cloud: cloudReady });
    expect(a.engine).toBe('eco');
    expect(a.decision.reason).toBe('cloud-failed');
    expect(a.cited[0]?.id).toBe('ach-2021-jwst');
    expect(a.text).toContain('James Webb');
  });

  it('does not repeat an identical cloud request', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ answer: 'ok', citedAchievementIds: [] }), { status: 200 }));
    vi.stubGlobal('fetch', fetchMock);
    await route('télescope James Webb', { mode: 'cloud', cloud: cloudReady });
    await route('télescope James Webb', { mode: 'cloud', cloud: cloudReady });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
