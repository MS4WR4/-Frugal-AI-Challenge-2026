import { describe, expect, it } from 'vitest';
import { adaptMuseumData, isSafeHttpUrl, pickText } from '../../src/modules/muse-ai/adapters/museumAdapter';
import { runEcoEngine } from '../../src/modules/muse-ai/core/engines/eco/ecoEngine';
import { ar } from '../../src/modules/muse-ai/i18n/ar';
import { en } from '../../src/modules/muse-ai/i18n/en';
import { fr } from '../../src/modules/muse-ai/i18n/fr';
import { isRtl, translate } from '../../src/modules/muse-ai/i18n';
import { initialMetrics, recordQuery } from '../../src/modules/muse-ai/monitoring/metricsStore';
import type { HostMuseumRecord } from '../../src/modules/muse-ai/types';
import { buildEngine } from '../helpers/fixtures';

const { request, knowledge } = buildEngine();
const eco = (...args: Parameters<typeof request>) => runEcoEngine(request(...args));

describe('Eco Engine — information retrieval', () => {
  it('answers a factual question from museum content with its sources', () => {
    const r = eco('Parle-moi du télescope James Webb');
    expect(r.cited[0]?.id).toBe('ach-2021-jwst');
    expect(r.text).toContain('2021');
    expect(r.sources.length).toBeGreaterThan(0);
    expect(r.isUncertain).toBe(false);
  });
  it('lists achievements of a year', () => {
    const r = eco("Que s'est-il passé en 2012 ?");
    expect(r.intent).toBe('by-year');
    expect(r.cited.map((c) => c.id)).toEqual(['ach-2012-crispr']);
  });
  it('says so when a year has no entry and offers the nearest ones', () => {
    const r = eco('2027');
    expect(r.text).toContain('2027');
    expect(r.cited.every((c) => c.year !== 2027)).toBe(true);
  });
  it('lists achievements of a category, optionally narrowed by year', () => {
    expect(eco('Quelles réussites en médecine ?').cited.every((c) => c.category === 'medicine')).toBe(true);
    expect(eco('médecine 2020').cited.map((c) => c.id)).toEqual(['ach-2020-mrna']);
  });
});

describe('Eco Engine — comprehension', () => {
  it('gives the simplified description on request', () => {
    const r = eco('Explique simplement CRISPR');
    const entry = knowledge.byId.get('ach-2012-crispr')!;
    expect(r.text).toContain(pickText(entry.simpleDescription, 'fr'));
    expect(r.text).not.toContain(pickText(entry.description, 'fr'));
  });
  it('adapts to a child audience', () => {
    const entry = knowledge.byId.get('ach-2012-crispr')!;
    expect(eco('Explique CRISPR pour un enfant').text).toContain(pickText(entry.childDescription, 'fr'));
  });
  it('compares two achievements using only recorded facts', () => {
    const r = eco('Compare CRISPR et les vaccins à ARN messager');
    expect(r.cited.map((c) => c.id)).toEqual(['ach-2012-crispr', 'ach-2020-mrna']);
    expect(r.text).toContain('8 ans');
  });
  it('refuses to compare when only one side is found', () => {
    const r = eco('Compare CRISPR et le football');
    expect(r.cited.length).toBe(1);
    expect(r.isUncertain).toBe(true);
  });
  it('answers follow-up questions about the previous answer', () => {
    const r = eco('Quel est son impact ?', 'fr', { lastCitedIds: ['ach-2021-jwst'] });
    expect(r.cited[0]?.id).toBe('ach-2021-jwst');
    expect(r.text).toContain(pickText(knowledge.byId.get('ach-2021-jwst')!.socialImpact!, 'fr'));
  });
  it('uses the on-site context for "this achievement"', () => {
    const r = eco('Explique-moi cette réussite', 'fr', { context: { currentAchievementId: 'ach-2015-ligo' } });
    expect(r.cited[0]?.id).toBe('ach-2015-ligo');
  });
  it('honours an explicit anchor (Simplify button)', () => {
    const r = runEcoEngine({ ...request('Simplifier'), anchorId: 'ach-2008-lhc', detailLevel: 'simple' });
    expect(r.cited[0]?.id).toBe('ach-2008-lhc');
  });
});

describe('Eco Engine — orientation', () => {
  it('recommends from the visitor interest', () => {
    const r = eco("J'aime l'espace, que voir ?");
    expect(r.cited.length).toBeGreaterThan(1);
    expect(r.cited.every((c) => c.category === 'space')).toBe(true);
    expect(r.navigation.some((n) => n.route === '/exhibition/space')).toBe(true);
  });
  it('gives an overview computed from the data when no interest is stated', () => {
    const r = eco('Recommande-moi une exposition');
    expect(new Set(r.cited.map((c) => c.category)).size).toBe(r.cited.length);
  });
  it('recommends within the current exhibition', () => {
    const r = eco('What can I see in this room?', 'en', { context: { currentExhibitionId: 'energy' } });
    expect(r.cited.every((c) => c.category === 'energy')).toBe(true);
  });
  it('offers navigation actions that point to real entries', () => {
    const r = eco('télescope James Webb');
    expect(r.navigation[0]).toMatchObject({ route: '/exhibition/space/ach-2021-jwst', achievementId: 'ach-2021-jwst' });
  });
});

describe('Eco Engine — responsible answers', () => {
  it.each(['Quel temps fait-il demain ?', 'best pizza in Paris', 'Qui a gagné la coupe du monde ?', 'Écris-moi un poème'])(
    'declines out-of-scope question: %s',
    (q) => {
      const r = eco(q);
      expect(r.cited).toEqual([]);
      expect(r.isUncertain).toBe(true);
      expect(r.sources).toEqual([]);
      expect(r.navigation).toEqual([]);
    },
  );
  it('labels imagined future scenarios, in every language', () => {
    expect(eco('bibliothèques civiques 2046').text).toContain('Futur imaginé');
    expect(eco('lunar far side radio observatory', 'en').text).toContain('Imagined future');
    expect(eco('Compare 2006 et 2046').text).toContain("l'autre un futur imaginé");
  });
  it('never labels a historical entry as imagined', () => {
    expect(eco('télescope James Webb').text).not.toContain('imaginé');
  });
  it('answers in the language of the question', () => {
    expect(eco('What happened in 2019?', 'fr').language).toBe('en');
    expect(eco('ما هي إنجازات الفضاء؟', 'fr').text).toContain('الفضاء');
  });
  it('flags Hassaniya answers as provisional', () => {
    const r = eco('شنهو لقاح حمة الناموس؟', 'mey');
    expect(r.cited[0]?.id).toBe('ach-2021-malaria');
    expect(r.hassaniyaProvisional).toBe(true);
    expect(r.text).toContain('تجريبي');
  });
  it('proposes follow-up questions that it can itself answer', () => {
    const first = eco('télescope James Webb');
    for (const suggestion of first.suggestions) {
      const next = eco(suggestion, 'fr', { lastCitedIds: first.cited.map((c) => c.id) });
      expect(next.cited.length, suggestion).toBeGreaterThan(0);
    }
  });
});

describe('MuseumAdapter — replaceable knowledge', () => {
  const custom: HostMuseumRecord[] = [
    { id: 'a1', title: { en: 'Printing press' }, description: { en: 'Movable type spread books.' }, year: 1450, category: 'Printing' },
    { id: 'a2', title: { en: 'Moon city' }, description: { en: 'A city on the Moon.' }, year: 2090, category: 'printing', status: 'historical', relatedIds: ['a1', 'ghost'], sources: [{ id: 's', label: 'Bad link', url: 'javascript:alert(1)' }] },
    { id: '', title: { en: 'No id' }, description: {}, year: 2000, category: 'x' },
  ];
  it('works with a completely different museum without touching the engine', () => {
    const engine = buildEngine(custom);
    const r = runEcoEngine(engine.request('printing press', 'en'));
    expect(r.cited[0]?.id).toBe('a1');
  });
  it('skips invalid records and cleans references', () => {
    const k = adaptMuseumData(custom, { historicalCutoffYear: 2026 });
    expect(k.achievements.map((a) => a.id)).toEqual(['a1', 'a2']);
    expect(k.byId.get('a2')!.relatedIds).toEqual(['a1']);
  });
  it('never lets a date after the cutoff pass as history', () => {
    expect(adaptMuseumData(custom).byId.get('a2')!.status).toBe('future-scenario');
  });
  it('drops unsafe source links', () => {
    expect(adaptMuseumData(custom).byId.get('a2')!.sources[0]!.url).toBeUndefined();
    expect(isSafeHttpUrl('https://example.org')).toBe(true);
    expect(isSafeHttpUrl('data:text/html,x')).toBe(false);
  });
  it('falls back to another language when a translation is missing', () => {
    expect(pickText({ en: 'Hello' }, 'fr')).toBe('Hello');
    expect(pickText({ ar: 'مرحبا', fr: 'Bonjour' }, 'mey')).toBe('مرحبا');
  });
  it('changes its version when the content changes', () => {
    expect(adaptMuseumData(custom).version).not.toBe(knowledge.version);
  });
});

describe('interface languages', () => {
  it('has every key in French, English and Arabic', () => {
    const keys = Object.keys(fr).sort();
    expect(Object.keys(en).sort()).toEqual(keys);
    expect(Object.keys(ar).sort()).toEqual(keys);
  });
  it('switches direction for Arabic and Hassaniya', () => {
    expect(isRtl('ar')).toBe(true);
    expect(isRtl('mey')).toBe(true);
    expect(isRtl('fr')).toBe(false);
  });
  it('falls back to French for an unknown key, and interpolates', () => {
    expect(translate('en', 'semantic.state.installing', { progress: 40 })).toContain('40');
    expect(translate('ar', 'does.not.exist')).toBe('does.not.exist');
  });
});

describe('metrics', () => {
  it('accumulates real counts and averages', () => {
    let m = initialMetrics(1000);
    m = recordQuery(m, { engine: 'eco', reason: 'eco-sufficient', latencyMs: 2, offline: true, usedCloud: false });
    m = recordQuery(m, { engine: 'cloud', reason: 'cloud-enhanced', latencyMs: 400, offline: false, usedCloud: true });
    expect(m.queryCount).toBe(2);
    expect(m.averageLatencyMs).toBe(201);
    expect(m.engineCounts).toEqual({ eco: 1, smart: 0, cloud: 1 });
    expect(m.cloudRequestCount).toBe(1);
    expect(m.offlineQueryCount).toBe(1);
    expect(m.semanticPack.kind).toBe('unavailable');
  });
});
