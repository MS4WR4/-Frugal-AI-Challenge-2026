import React, { useEffect, useMemo, useState } from 'react';
import {
  FloatingAssistant,
  MuseAIProvider,
  MuseAssistant,
  pickText,
  type MuseumContextState,
  type MuseumDomainId,
  type SupportedLanguage,
} from '../modules/muse-ai';
import { SAMPLE_ACHIEVEMENTS, SAMPLE_EXHIBITIONS } from './data/sampleMuseum';
import './demo.css';

/**
 * Demonstration mapping from the sample's categories to the museum's five official domains.
 * Only unambiguous categories are mapped; "science", "space" and "environment" are left out on
 * purpose, so the demo also shows the neutral presentation of an unknown domain. The real
 * museum supplies its own mapping (or a `domain` on each record).
 */
const DEMO_DOMAINS: Record<string, MuseumDomainId> = {
  medicine: 'sante',
  energy: 'energie',
  transportation: 'transport',
  technology: 'technologies',
  ai: 'technologies',
  'human-rights': 'societe',
  education: 'societe',
  cooperation: 'societe',
  culture: 'societe',
  society: 'societe',
};

type HostTheme = 'light' | 'dark';

/**
 * Development and test bench for the MUSE module. This is NOT the museum: it only stands in
 * for the host application, using nothing but the module's public API (the same API the real
 * museum will use). The left column simulates "where the visitor is" in the host museum.
 *
 * `?theme=dark` starts the host in dark mode; `?theme=module` leaves the theme to the module
 * (the visitor then gets an appearance setting), as when MUSE runs on its own.
 */
export const DemoApp: React.FC = () => {
  const [language, setLanguage] = useState<SupportedLanguage>('fr');
  const [context, setContext] = useState<MuseumContextState>({});
  const [lastNavigation, setLastNavigation] = useState<string>('');
  const requested = useMemo(() => new URLSearchParams(window.location.search).get('theme'), []);
  const hostControlsTheme = requested !== 'module';
  const [theme, setTheme] = useState<HostTheme>(requested === 'dark' ? 'dark' : 'light');

  const exhibitions = useMemo(() => Array.from(new Set(SAMPLE_ACHIEVEMENTS.map((a) => a.category))), []);
  const visible = SAMPLE_ACHIEVEMENTS.filter((a) => !context.currentExhibitionId || a.category === context.currentExhibitionId);
  const current = SAMPLE_ACHIEVEMENTS.find((a) => a.id === context.currentAchievementId);

  useEffect(() => {
    document.documentElement.lang = language === 'mey' ? 'ar-MR' : language;
  }, [language]);

  // The host owns the theme: it switches its own tokens and tells the module which scheme is on.
  useEffect(() => {
    if (hostControlsTheme) document.documentElement.dataset.theme = theme;
  }, [theme, hostControlsTheme]);

  return (
    <MuseAIProvider
      knowledgeBase={SAMPLE_ACHIEVEMENTS}
      exhibitions={SAMPLE_EXHIBITIONS}
      domainMap={DEMO_DOMAINS}
      language={language}
      onLanguageChange={setLanguage}
      defaultMode="auto"
      theme={hostControlsTheme ? { scheme: theme } : undefined}
      // Optional: serve the embedding model from your own origin instead of the Hugging Face Hub.
      modelBaseUrl={import.meta.env.VITE_MUSE_MODEL_BASE_URL || undefined}
      context={context}
      onNavigate={(route, target) => {
        // A real host would call its own router (or move its 3D camera) here.
        setLastNavigation(route);
        setContext({ currentExhibitionId: target.exhibitionId, currentAchievementId: target.achievementId, currentDomain: target.domain });
      }}
    >
      <div className="demo">
        <header className="demo__header">
          <div>
            <h1>MUSE — banc d'essai du module</h1>
            <p>
              Environnement de démonstration indépendant : données d'exemple, pas le musée national. Le module est monté
              deux fois (intégré ci-dessous et flottant en bas de page) et partage le même état.
            </p>
          </div>
          {hostControlsTheme && (
            <button type="button" className="demo__theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} data-testid="demo-theme">
              Thème du musée : {theme === 'light' ? 'clair' : 'sombre'}
            </button>
          )}
        </header>

        <main className="demo__main">
          <aside className="demo__host" aria-labelledby="demo-host-title">
            <h2 id="demo-host-title">Contexte simulé du musée hôte</h2>
            <label htmlFor="demo-exhibition">Exposition visitée</label>
            <select
              id="demo-exhibition"
              value={context.currentExhibitionId ?? ''}
              onChange={(e) => setContext({ currentExhibitionId: e.target.value || undefined, currentDomain: DEMO_DOMAINS[e.target.value] })}
            >
              <option value="">(aucune)</option>
              {exhibitions.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
            <p id="demo-list-label">Fiche consultée</p>
            <ul aria-labelledby="demo-list-label">
              {visible.map((a) => (
                <li key={a.id}>
                  <button
                    type="button"
                    aria-pressed={a.id === context.currentAchievementId}
                    onClick={() => setContext({ currentExhibitionId: a.category, currentAchievementId: a.id, currentDomain: DEMO_DOMAINS[a.category] })}
                  >
                    <span>{a.year}</span> {pickText(a.title, language)}
                  </button>
                </li>
              ))}
            </ul>
            <p className="demo__log" role="status" data-testid="demo-navigation">
              {lastNavigation ? `onNavigate → ${lastNavigation}` : 'onNavigate : aucun appel'}
            </p>
            {current && <p className="demo__log">Fiche active : {current.id}</p>}
          </aside>

          <div className="demo__assistant">
            <MuseAssistant />
          </div>
        </main>
        <FloatingAssistant />
      </div>
    </MuseAIProvider>
  );
};
