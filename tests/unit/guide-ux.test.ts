import { describe, expect, it } from 'vitest';
import { SAMPLE_ACHIEVEMENTS, SAMPLE_EXHIBITIONS } from '../../src/demo/data/sampleMuseum';
import { adaptMuseumData } from '../../src/modules/muse-ai/adapters/museumAdapter';
import { emptyConversation, updateConversation } from '../../src/modules/muse-ai/core/context/conversationState';
import { runEcoEngine } from '../../src/modules/muse-ai/core/engines/eco/ecoEngine';
import { tpl } from '../../src/modules/muse-ai/core/engines/eco/templates';
import { translate } from '../../src/modules/muse-ai/i18n';
import { ar } from '../../src/modules/muse-ai/i18n/ar';
import { en } from '../../src/modules/muse-ai/i18n/en';
import { fr } from '../../src/modules/muse-ai/i18n/fr';
import type { HostMuseumRecord, SupportedLanguage } from '../../src/modules/muse-ai/types';
import { buildEngine } from '../helpers/fixtures';

const { request, knowledge, lexicon } = buildEngine();
const LANGUAGES: SupportedLanguage[] = ['fr', 'en', 'ar', 'mey'];

const pickLabel = (exhibitionId: string, language: SupportedLanguage) => lexicon.label(exhibitionId, language);

const FUTURE: Record<SupportedLanguage, string> = {
  fr: 'Quels sont les scénarios futurs imaginés ?',
  en: 'What future scenarios does the museum imagine?',
  ar: 'ما هي سيناريوهات المستقبل المتخيلة؟',
  mey: 'ما هي سيناريوهات المستقبل المتخيلة؟',
};
const RELATED: Record<SupportedLanguage, string> = {
  fr: 'Quels exploits sont liés à celui-ci ?',
  en: 'Which achievements are related to this one?',
  ar: 'ما هي الإنجازات المرتبطة بهذا الإنجاز؟',
  mey: 'ما هي الإنجازات المرتبطة بهذا الإنجاز؟',
};

describe('guided steps of the welcome screen reach the engine, in every language', () => {
  // Domains are host metadata: here, the same mapping the demo bench gives the provider.
  const mapped = adaptMuseumData(SAMPLE_ACHIEVEMENTS, {
    exhibitions: SAMPLE_EXHIBITIONS,
    domainMap: { medicine: 'sante', energy: 'energie', transportation: 'transport', technology: 'technologies', ai: 'technologies', society: 'societe', education: 'societe' },
  });
  const domains = [...new Set(mapped.achievements.map((a) => a.domain).filter(Boolean))] as Array<NonNullable<(typeof mapped.achievements)[number]['domain']>>;
  it('the sample knowledge carries official domains (otherwise these tests prove nothing)', () => {
    expect(domains.length).toBeGreaterThan(2);
  });
  it.each(LANGUAGES)('"Discover the museum" → a domain lists exactly the entries of that domain, in date order (%s)', (language) => {
    for (const domain of domains) {
      const label = translate(language, `domain.${domain}`);
      const r = runEcoEngine(request(translate(language, 'guide.discover.ask', { domain: label }), language, { knowledge: mapped, guide: { domain, domainLabel: label } }));
      const expected = mapped.achievements.filter((a) => a.domain === domain).sort((a, b) => a.year - b.year).slice(0, 12).map((a) => a.id);
      expect(r.outcome).toBe('supported');
      expect(r.cited.map((c) => c.id)).toEqual(expected);
      expect(r.isStructured).toBe(true);
      const list = r.blocks.find((b) => b.type === 'list');
      expect(list && 'title' in list ? list.title : '').toContain(label);
    }
  });
  it('a domain without entries is declined, not filled with something else', () => {
    const empty = runEcoEngine(request('Que puis-je découvrir dans le domaine « Transport » ?', 'fr', { guide: { domain: 'transport', domainLabel: 'Transport' }, knowledge: { ...mapped, achievements: mapped.achievements.filter((a) => a.domain !== 'transport') } }));
    expect(empty.outcome).toBe('out-of-scope');
    expect(empty.cited).toEqual([]);
  });
  it.each(LANGUAGES)('"Guide my visit" → an interest recommends entries of that exhibition and says why (%s)', (language) => {
    const exhibitionId = 'space';
    const name = pickLabel(exhibitionId, language);
    const r = runEcoEngine(request(translate(language, 'guide.visit.ask', { category: name }), language, { guide: { exhibitionId } }));
    expect(r.outcome).toBe('supported');
    expect(r.cited.length).toBeGreaterThan(1);
    expect(r.cited.every((c) => c.exhibitionId === exhibitionId)).toBe(true);
    const list = r.blocks.find((b) => b.type === 'list');
    // The reason is stated (the interest the visitor gave), and each entry carries its own short description.
    expect(list && 'title' in list ? list.title : '').toContain(name);
    expect(list && 'items' in list ? list.items.every((item) => Boolean(item.text)) : false).toBe(true);
  });
  it('an interest typed in the visitor\'s own words is understood without the buttons (French, English)', () => {
    const fr1 = runEcoEngine(request('Je m’intéresse à l’espace. Que me conseillez-vous ?', 'fr'));
    expect(fr1.cited.length).toBeGreaterThan(0);
    expect(fr1.cited.some((c) => c.exhibitionId === 'space')).toBe(true);
    const en1 = runEcoEngine(request('I am interested in space. What do you recommend?', 'en'));
    expect(en1.cited.some((c) => c.exhibitionId === 'space')).toBe(true);
  });
  it.each(LANGUAGES)('the contextual questions about the entry in view stay on that entry (%s)', (language) => {
    const here = 'ach-2012-crispr';
    for (const key of ['welcome.q.explain', 'context.q.why'] as const) {
      const r = runEcoEngine(request(translate(language, key), language, { anchorId: here }));
      expect(r.cited.map((c) => c.id)).toEqual([here]);
    }
    const related = runEcoEngine(request(translate(language, 'context.q.related'), language, { anchorId: here }));
    expect(related.cited.some((c) => knowledge.byId.get(here)!.relatedIds.includes(c.id))).toBe(true);
  });
});

describe('the three welcome questions are real questions, in every language', () => {
  it.each(LANGUAGES)('"What can I discover?" proposes entries from several exhibitions (%s)', (language) => {
    const r = runEcoEngine(request(translate(language, 'welcome.q.discover'), language));
    expect(r.outcome).toBe('supported');
    expect(r.cited.length).toBeGreaterThan(2);
    expect(new Set(r.cited.map((c) => c.exhibitionId)).size).toBeGreaterThan(2);
  });
  it.each(LANGUAGES)('"Where should I start?" gives the first entries of the museum, in order (%s)', (language) => {
    const r = runEcoEngine(request(translate(language, 'welcome.q.start'), language));
    const first = [...knowledge.achievements].sort((a, b) => a.year - b.year).slice(0, 3).map((a) => a.id);
    expect(r.outcome).toBe('supported');
    expect(r.cited.map((c) => c.id)).toEqual(first);
  });
  it.each(LANGUAGES)('"Where should I start?" starts in the room the visitor is in (%s)', (language) => {
    const r = runEcoEngine(request(translate(language, 'welcome.q.start'), language, { context: { currentExhibitionId: 'space' } }));
    expect(r.cited.length).toBeGreaterThan(0);
    expect(r.cited.every((c) => c.exhibitionId === 'space')).toBe(true);
    const years = r.cited.map((c) => c.year);
    expect(years).toEqual([...years].sort((a, b) => a - b));
  });
  it.each(LANGUAGES)('"Explain this achievement" uses the entry the visitor is looking at (%s)', (language) => {
    const here = 'ach-2012-crispr';
    const anchored = runEcoEngine({ ...request(translate(language, 'welcome.q.explain'), language), anchorId: here });
    expect(anchored.cited.map((c) => c.id)).toEqual([here]);
    expect(anchored.outcome).toBe('supported');
    const onScreen = runEcoEngine(request(translate(language, 'welcome.q.explain'), language, { context: { currentAchievementId: here } }));
    expect(onScreen.cited[0]?.id).toBe(here);
  });
  it.each(LANGUAGES)('"Explain this achievement" with nothing in view helps the visitor choose, without guessing (%s)', (language) => {
    const r = runEcoEngine(request(translate(language, 'welcome.q.explain'), language));
    expect(r.outcome).toBe('clarification');
    expect(r.cited).toEqual([]);
    const list = r.blocks.find((b) => b.type === 'list');
    expect(list?.type === 'list' && list.items.length).toBeGreaterThan(2);
  });
});

describe('abilities kept behind the simpler interface', () => {
  const here = 'ach-2012-crispr';
  it.each(LANGUAGES)('lists only imagined scenarios, labelled as such (%s)', (language) => {
    const r = runEcoEngine(request(FUTURE[language], language));
    expect(r.cited.length).toBeGreaterThan(2);
    expect(r.cited.every((c) => c.status === 'future-scenario')).toBe(true);
    expect(r.blocks.some((b) => b.type === 'note' && b.tone === 'future')).toBe(true);
  });
  it.each(LANGUAGES)('lists a chosen exhibition (%s)', (language) => {
    const { lexicon } = buildEngine();
    const r = runEcoEngine(request(tpl(language, 'sugCategory', { category: lexicon.label('medicine', language) }), language));
    expect(r.cited.length).toBeGreaterThan(1);
    expect(r.cited.every((c) => c.category === 'medicine')).toBe(true);
  });
  it.each(LANGUAGES)('"simpler" and "more" stay on the same entry (%s)', (language) => {
    for (const [key, level] of [['sugSimpler', 'simple'], ['sugDetail', 'advanced']] as const) {
      const r = runEcoEngine({ ...request(tpl(language, key), language), anchorId: here, detailLevel: level });
      expect(r.cited[0]?.id, key).toBe(here);
      expect(r.outcome, key).toBe('supported');
    }
  });
  it.each(LANGUAGES)('proposes related entries, not the same one (%s)', (language) => {
    const r = runEcoEngine({ ...request(RELATED[language], language), anchorId: here });
    expect(r.cited.some((c) => c.id !== here)).toBe(true);
    const related = knowledge.byId.get(here)!.relatedIds;
    expect(r.cited.some((c) => related.includes(c.id))).toBe(true);
  });
  it.each(LANGUAGES)('moves on to an entry not shown yet (%s)', (language) => {
    const first = runEcoEngine({ ...request(translate(language, 'welcome.q.explain'), language), anchorId: here });
    const state = updateConversation(emptyConversation(), { citedIds: first.cited.map((c) => c.id), category: first.cited[0]?.category, intent: first.intent, singleTopic: first.singleTopic });
    const next = runEcoEngine(request(tpl(language, 'sugExample'), language, { conversation: state, lastCitedIds: state.lastCitedIds }));
    expect(next.cited.length).toBeGreaterThan(0);
    expect(next.cited.some((c) => c.id !== here)).toBe(true);
  });
});

describe('visitor wording', () => {
  it('writes plurals instead of "(s)"', () => {
    expect(tpl('fr', 'rangeHeader', { from: 2015, to: 2018, count: 6 })).toBe('Entre 2015 et 2018 : 6 exploits');
    expect(tpl('fr', 'rangeHeader', { from: 2015, to: 2015, count: 1 })).toBe('Entre 2015 et 2015 : 1 exploit');
    expect(tpl('en', 'compareGap', { years: 1 })).toBe('Time gap: 1 year.');
    expect(tpl('en', 'compareGap', { years: 9 })).toBe('Time gap: 9 years.');
  });
  it('uses the visitor names of the engines and keeps the technical ones apart', () => {
    expect(translate('fr', 'engine.eco')).toBe('Guide hors connexion');
    expect(translate('fr', 'engine.smart')).toBe('Recherche avancée');
    expect(translate('fr', 'engine.cloud')).toBe('Assistance en ligne');
    expect(translate('fr', 'engine.eco.tech')).toContain('ECO');
    expect(translate('fr', 'chat.new')).toBe('Nouvelle conversation');
    expect(translate('fr', 'semantic.install')).toBe('Activer la recherche avancée');
    expect(translate('fr', 'action.read')).toBe('Écouter');
    expect(translate('fr', 'welcome.title')).toBe('Bonjour !');
  });
  it('has every interface string in French, English and Arabic', () => {
    // Key coverage is enforced by the compiler (Record<TranslationKey, string>); here: no empty text.
    expect(Object.keys(en).sort()).toEqual(Object.keys(fr).sort());
    expect(Object.keys(ar).sort()).toEqual(Object.keys(fr).sort());
    for (const table of [fr, en, ar]) expect(Object.entries(table).filter(([key, value]) => !value && key !== 'hassaniya.banner')).toEqual([]);
  });
});

describe('museum domains come from metadata only', () => {
  const base = (extra: Partial<HostMuseumRecord>): HostMuseumRecord => ({ id: 'x', title: { fr: 'Vaccin et énergie solaire' }, description: { fr: 'Un texte sur la santé.' }, year: 2020, category: 'divers', ...extra });
  it('uses the record domain first, then the host map, else none', () => {
    expect(adaptMuseumData([base({ domain: 'transport' })], { domainMap: { divers: 'sante' } }).achievements[0]!.domain).toBe('transport');
    expect(adaptMuseumData([base({})], { domainMap: { divers: 'sante' } }).achievements[0]!.domain).toBe('sante');
    // The text mentions health and energy: without metadata the entry stays neutral.
    expect(adaptMuseumData([base({})]).achievements[0]!.domain).toBeUndefined();
  });
  it('ignores a domain that is not one of the five official ones', () => {
    expect(adaptMuseumData([base({ domain: 'espace' as never })]).achievements[0]!.domain).toBeUndefined();
  });
  it('keeps the knowledge base status and location untouched', () => {
    const location = { scene: 'hall-sante', layer: 'etage-1', position: [1, 2, 3] };
    const k = adaptMuseumData([base({ location, status: 'future-scenario' })], { exhibitions: [{ id: 'divers', title: { fr: 'Divers' }, location: { scene: 'hall' } }] });
    expect(k.achievements[0]!.location).toEqual(location);
    expect(k.achievements[0]!.status).toBe('future-scenario');
    // A 3D exhibition without URL is still reachable: its id is handed back as the route.
    expect(k.exhibitions[0]!.route).toBe('divers');
  });
  it('maps the demo sample only where the category is unambiguous', () => {
    const k = adaptMuseumData(SAMPLE_ACHIEVEMENTS, { domainMap: { medicine: 'sante' } });
    expect(k.byId.get('ach-2020-mrna')!.domain).toBe('sante');
    expect(k.byId.get('ach-2021-jwst')!.domain).toBeUndefined();
  });
});
