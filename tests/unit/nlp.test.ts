import { describe, expect, it } from 'vitest';
import { bridgeHassaniyaQuery } from '../../src/modules/muse-ai/core/nlp/hassaniyaBridge';
import { detectQueryLanguage } from '../../src/modules/muse-ai/core/nlp/languageDetect';
import { normalizeForSearch } from '../../src/modules/muse-ai/core/nlp/normalize';
import { analyzeQuery } from '../../src/modules/muse-ai/core/nlp/queryAnalysis';
import { buildEngine } from '../helpers/fixtures';

const { lexicon } = buildEngine();
const range = { min: 2006, max: 2046 };
const analyze = (q: string, lang: 'fr' | 'en' | 'ar' | 'mey' = 'fr') => analyzeQuery(q, lang, lexicon, range);

describe('text normalization', () => {
  it('removes Latin accents, case, elisions and hyphens', () => {
    expect(normalizeForSearch("L'Édition génomique CRISPR-Cas9")).toBe('l edition genomique crispr cas9');
  });
  it('unifies Arabic letter variants and strips diacritics', () => {
    expect(normalizeForSearch('الطَّاقَةُ')).toBe(normalizeForSearch('الطاقه'));
    expect(normalizeForSearch('أإآ')).toBe('ااا');
  });
});

describe('language detection', () => {
  it('detects each supported language from the question itself', () => {
    expect(detectQueryLanguage('What happened in 2012?', 'fr')).toBe('en');
    expect(detectQueryLanguage('Compare 2006 et 2046', 'en')).toBe('fr');
    expect(detectQueryLanguage('ما هي إنجازات الفضاء؟', 'fr')).toBe('ar');
    expect(detectQueryLanguage('شنهو لقاح الملاريا؟', 'ar')).toBe('mey');
  });
  it('falls back to the interface language when unsure', () => {
    expect(detectQueryLanguage('CRISPR', 'en')).toBe('en');
  });
});

describe('intent recognition', () => {
  it.each([
    ['Bonjour', 'greeting'],
    ["Que s'est-il passé en 2012 ?", 'by-year'],
    ['Quelles sont les réussites en médecine ?', 'by-category'],
    ['Recommande-moi une exposition', 'recommend'],
    ["J'aime l'espace, que voir ?", 'recommend'],
    ["Où est l'exposition sur l'énergie ?", 'find-exhibition'],
    ['Compare CRISPR et les vaccins à ARN messager', 'compare'],
    ['Compare 2006 et 2046', 'compare'],
    ['Explique simplement le télescope James Webb', 'simplify'],
    ['Pourquoi CRISPR est-il important ?', 'impact'],
    ['Comment fonctionne le télescope James Webb ?', 'explain'],
    ["Qu'est-ce que CRISPR ?", 'definition'],
    ['Qui a inventé CRISPR ?', 'factual'],
    ['Que s’est-il passé entre 2015 et 2018 ?', 'timeline'],
    ['Donne-moi plus de détails sur CRISPR', 'detail'],
    ['télescope James Webb', 'search'],
  ])('%s -> %s', (query, intent) => {
    expect(analyze(query).intent).toBe(intent);
  });

  it('keeps only topic words as content terms', () => {
    expect(analyze('Explique simplement le télescope James Webb').contentTerms).toEqual(['telescope', 'james', 'webb']);
    expect(analyze("J'ai une question sur le trou noir").contentTerms).toEqual(['trou', 'noir']);
  });
  it('treats "for a child" as an audience, but "children" in a topic as content', () => {
    expect(analyze('Explique CRISPR pour un enfant').wantsChildLevel).toBe(true);
    expect(analyze('malaria vaccine for African children', 'en').wantsChildLevel).toBe(false);
  });
  it('extracts years and themes', () => {
    const a = analyze('réussites médicales de 2020');
    expect(a.years).toEqual([2020]);
    expect(a.categoryIds).toContain('medicine');
  });
  it('recognises requests about imagined futures', () => {
    expect(analyze('Quels sont les scénarios futurs imaginés ?').statusFilter).toBe('future-scenario');
  });
});

describe('Hassaniya bridge (provisional)', () => {
  it('maps curated Hassaniya words to Arabic concepts', () => {
    const bridge = bridgeHassaniyaQuery('شنهو دور الضو في موريتانيا؟');
    expect(bridge.matchedTerms).toContain('شنهو');
    expect(bridge.projectedArabicConcepts.join(' ')).toContain('طاقة');
  });
  it('matches whole words only', () => {
    // "ما هو" is standard Arabic "what is": it must not be read as Hassaniya "water".
    expect(bridgeHassaniyaQuery('ما هو الثقب الأسود؟').projectedArabicConcepts.join(' ')).not.toContain('ماء');
  });
  it('does not search for question words', () => {
    expect(bridgeHassaniyaQuery('شنهو').projectedArabicConcepts).toEqual([]);
  });
});
