import React, { useEffect, useMemo, useState } from 'react';
import { SAMPLE_ACHIEVEMENTS } from '../src/demo/data/sampleMuseum';
import {
  FloatingAssistant,
  MuseAIProvider,
  MuseAssistant,
  type HostMuseumRecord,
  type MuseumContextState,
  type MuseumDomainId,
  type MuseumExhibition,
  type NavigationTarget,
} from '../src/modules/muse-ai';
import './host.css';

/**
 * Minimal, separate integration host — NOT the museum and not the demo bench. It imports the
 * module through its public API only and differs from the demo on purpose:
 *   - its own global CSS (serif fonts, uppercase buttons, paragraph margins, content-box sizing);
 *   - its own theme tokens, set on its shell element and switched by the host;
 *   - a "3D" knowledge base: entries have a scene, a layer and a position, and no URL;
 *   - the assistant embedded in a small popout and floating at the bottom start.
 */
const DOMAIN_OF: Record<string, MuseumDomainId> = { medicine: 'sante', energy: 'energie', transportation: 'transport', technology: 'technologies', society: 'societe' };
const KEPT = ['medicine', 'energy', 'transportation', 'technology', 'society', 'space'];

const RECORDS: HostMuseumRecord[] = SAMPLE_ACHIEVEMENTS.filter((r) => KEPT.includes(r.category)).map((r, index) => ({
  ...r,
  route: undefined,
  exhibitionId: `salle-${r.category}`,
  domain: DOMAIN_OF[r.category],
  location: { scene: `salle-${r.category}`, layer: r.year > 2026 ? 'futur' : 'histoire', position: [index * 2, 0, r.year - 2006] },
}));
const EXHIBITIONS: MuseumExhibition[] = KEPT.map((category) => ({
  id: `salle-${category}`,
  title: { fr: `Salle ${category}`, en: `${category} room` },
  domain: DOMAIN_OF[category],
  location: { scene: `salle-${category}` },
}));

export const Host: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [context, setContext] = useState<MuseumContextState>({});
  const [last, setLast] = useState<{ route: string; target: NavigationTarget } | null>(null);
  // Stand-in for a 3D scene's movement controls: a key listener on the window, suspended while
  // the guide has keyboard focus (see docs/INTEGRATION.md, "Keyboard and movement controls").
  const [guideFocused, setGuideFocused] = useState(false);
  const [moves, setMoves] = useState(0);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (['w', 'a', 's', 'd', 'z', 'q', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) setMoves((n) => n + 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const first = useMemo(() => RECORDS.find((r) => r.id === 'ach-2020-mrna')!, []);

  return (
    <div className="host" data-theme={theme} data-testid="host">
      <h1>Hôte minimal</h1>
      <p data-testid="host-paragraph">Paragraphe de l'hôte, avec ses propres marges et sa propre police.</p>
      <button type="button" data-testid="host-theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
        Thème : {theme}
      </button>{' '}
      <button type="button" data-testid="host-visit" onClick={() => setContext({ currentAchievementId: first.id, currentExhibitionId: first.exhibitionId, currentDomain: first.domain, currentScene: 'salle-medicine', currentTimelineYear: first.year })}>
        Visiter une fiche
      </button>
      <p className="host__log" data-testid="host-controls">
        déplacement : {guideFocused ? 'suspendu (le guide a le clavier)' : 'actif'} · touches reçues par la scène : <span data-testid="host-moves">{moves}</span>
      </p>
      <p className="host__log" data-testid="host-navigation">
        {last ? JSON.stringify(last) : 'aucune navigation'}
      </p>

      <MuseAIProvider
        knowledgeBase={RECORDS}
        exhibitions={EXHIBITIONS}
        language="fr"
        theme={{ scheme: theme }}
        context={context}
        cloudEndpoint={null}
        storageNamespace="host-fixture"
        onNavigate={(route, target) => setLast({ route, target })}
        onFocusChange={setGuideFocused}
      >
        <div className="host__popout">
          <MuseAssistant variant="embedded" />
        </div>
        <FloatingAssistant position="bottom-start" zIndex={40} />
      </MuseAIProvider>
    </div>
  );
};
