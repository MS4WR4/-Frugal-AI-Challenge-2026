import { SAMPLE_ACHIEVEMENTS, SAMPLE_EXHIBITIONS } from '../../src/demo/data/sampleMuseum';
import { adaptMuseumData } from '../../src/modules/muse-ai/adapters/museumAdapter';
import type { EngineRequest } from '../../src/modules/muse-ai/core/engines/eco/ecoEngine';
import { CategoryLexicon } from '../../src/modules/muse-ai/core/nlp/categoryLexicon';
import { MuseumKeywordIndex } from '../../src/modules/muse-ai/core/retrieval/keywordIndex';
import type { HostMuseumRecord, MuseumContextState, SupportedLanguage } from '../../src/modules/muse-ai/types';

export function buildEngine(records: HostMuseumRecord[] = SAMPLE_ACHIEVEMENTS) {
  const knowledge = adaptMuseumData(records, { exhibitions: records === SAMPLE_ACHIEVEMENTS ? SAMPLE_EXHIBITIONS : undefined });
  const index = new MuseumKeywordIndex(knowledge.achievements);
  const lexicon = new CategoryLexicon(knowledge);
  const request = (
    query: string,
    language: SupportedLanguage = 'fr',
    extra: Partial<EngineRequest> & { context?: MuseumContextState } = {},
  ): EngineRequest => ({
    query,
    language,
    detailLevel: 'standard',
    knowledge,
    index,
    lexicon,
    context: {},
    lastCitedIds: [],
    ...extra,
  });
  return { knowledge, index, lexicon, request };
}
