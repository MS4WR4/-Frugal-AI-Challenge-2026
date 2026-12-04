import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SAMPLE_ACHIEVEMENTS, SAMPLE_EXHIBITIONS } from '../../src/demo/data/sampleMuseum';
import {
  FloatingAssistant,
  MuseAIProvider,
  MuseAssistant,
  useMuseAI,
  type HostMuseumRecord,
  type MuseAIProviderProps,
  type MuseumDomainId,
} from '../../src/modules/muse-ai';
import { MuseumKeywordIndex } from '../../src/modules/muse-ai/core/retrieval/keywordIndex';
import { KeyValueStore } from '../../src/modules/muse-ai/storage/kv';

const DOMAINS: Record<string, MuseumDomainId> = { medicine: 'sante', energy: 'energie', transportation: 'transport', technology: 'technologies', society: 'societe' };

let ns = 0;
function mount(props: Partial<MuseAIProviderProps> = {}, children: React.ReactNode = <MuseAssistant />) {
  return render(
    <MuseAIProvider
      knowledgeBase={SAMPLE_ACHIEVEMENTS}
      exhibitions={SAMPLE_EXHIBITIONS}
      domainMap={DOMAINS}
      storageNamespace={`test-${ns++}`}
      cloudEndpoint={null}
      {...props}
    >
      {children}
    </MuseAIProvider>,
  );
}

function askQuestion(text: string, label = 'Votre question', scope: ReturnType<typeof within> = screen) {
  const input = scope.getByLabelText(label);
  fireEvent.change(input, { target: { value: text } });
  fireEvent.keyDown(input, { key: 'Enter' });
}
const answers = () => screen.queryAllByRole('article');
const openSettings = () => fireEvent.click(screen.getByRole('button', { name: 'Réglages' }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('welcome: a visitor who has never used an assistant', () => {
  it('shows the guide, a greeting, three ways to start, the question field and one offline indicator — nothing technical', () => {
    mount();
    const region = screen.getByRole('region', { name: 'Guide MUSE' });
    expect(within(region).getByRole('heading', { name: 'Guide MUSE' })).toBeInTheDocument();
    expect(within(region).getByRole('heading', { name: 'Bonjour !' })).toBeInTheDocument();
    expect(region).toHaveTextContent('Je suis MUSE, votre guide du musée. Que souhaitez-vous découvrir aujourd’hui ?');
    expect(within(region).getByPlaceholderText('Posez votre question…')).toBeInTheDocument();
    const actions = within(within(region).getByRole('list', { name: 'Pour commencer' })).getAllByRole('button');
    expect(actions.map((button) => button.querySelector('.muse-action__title')!.textContent)).toEqual(['Découvrir le musée', 'Comprendre un exploit', 'Guider ma visite']);
    // Besides the three actions: language, settings and send. (No microphone in this test browser.)
    expect(within(region).getAllByRole('button')).toHaveLength(5);
    expect(within(region).getByRole('combobox', { name: 'Langue du guide' })).toHaveValue('fr');
    expect(region.querySelectorAll('.muse-offline')).toHaveLength(1);
    // No engine, model or technical word on the main screen.
    expect(region).not.toHaveTextContent(/ECO|SMART|Gemini|ONNX|RAG|embedding|modèle|moteur|WebAssembly|ms\b/i);
  });

  it('"Découvrir le musée": only the domains the museum really has, then the entries of the chosen one', async () => {
    mount();
    fireEvent.click(screen.getByRole('button', { name: /Découvrir le musée/ }));
    const heading = screen.getByRole('heading', { name: 'Quel domaine souhaitez-vous découvrir ?' });
    expect(heading).toHaveFocus();
    const options = Array.from(document.querySelectorAll('.muse-domainbtn__name')).map((el) => el.textContent);
    // DOMAINS (above) maps five sample categories to the five official domains.
    expect(options).toEqual(['Technologies', 'Santé', 'Énergie', 'Transport', 'Société', 'Tout le musée']);
    fireEvent.click(screen.getByRole('button', { name: /^Santé/ }));
    await waitFor(() => expect(answers()).toHaveLength(1));
    expect(screen.getByText('Que puis-je découvrir dans le domaine « Santé » ?')).toBeInTheDocument();
    const domains = Array.from(answers()[0]!.querySelectorAll('.muse-domain')).map((el) => el.textContent);
    expect(domains.length).toBeGreaterThan(1);
    expect(new Set(domains)).toEqual(new Set(['Santé']));
  });

  it('"Découvrir le musée" skips the domain step when the host gives no domain', async () => {
    mount({ domainMap: {} });
    fireEvent.click(screen.getByRole('button', { name: /Découvrir le musée/ }));
    await waitFor(() => expect(answers()).toHaveLength(1));
    expect(screen.getByText('Que puis-je découvrir ?')).toBeInTheDocument();
  });

  it('a guided step can be left: focus returns to the action that opened it', () => {
    mount();
    fireEvent.click(screen.getByRole('button', { name: /Guider ma visite/ }));
    expect(screen.getByRole('heading', { name: 'Qu’est-ce qui vous intéresse ?' })).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Retour' }));
    expect(screen.getByRole('button', { name: /Guider ma visite/ })).toHaveFocus();
  });

  it('"Guider ma visite": the museum\'s own exhibitions as interests, a recommendation with its reason', async () => {
    mount({ onNavigate: vi.fn() });
    fireEvent.click(screen.getByRole('button', { name: /Guider ma visite/ }));
    const interests = within(document.querySelector<HTMLElement>('.muse-chiplist')!).getAllByRole('button').map((button) => button.textContent);
    expect(interests).toContain('Espace');
    expect(interests[interests.length - 1]).toBe('Je ne sais pas encore');
    fireEvent.click(screen.getByRole('button', { name: 'Espace' }));
    await waitFor(() => expect(answers()).toHaveLength(1));
    expect(answers()[0]).toHaveTextContent('Puisque « Espace » vous intéresse');
    expect(within(answers()[0]!).getByRole('button', { name: /Espace/ })).toBeInTheDocument(); // the exhibition, through onNavigate
  });

  it('"Comprendre un exploit" helps the visitor choose when the museum gives no context', async () => {
    mount();
    fireEvent.click(screen.getByRole('button', { name: /Comprendre un exploit/ }));
    expect(screen.getByRole('heading', { name: 'Quel exploit souhaitez-vous que je vous explique ?' })).toBeInTheDocument();
    const first = document.querySelector<HTMLButtonElement>('.muse-welcome button.muse-entryrow')!;
    const title = first.querySelector('.muse-ref__title')!.textContent!;
    fireEvent.click(first);
    await waitFor(() => expect(answers()).toHaveLength(1));
    expect(within(answers()[0]!).getByRole('heading', { name: title })).toBeInTheDocument();
  });

  it('with an achievement in view, its questions come first and all stay on it', async () => {
    mount({ context: { currentAchievementId: 'ach-2012-crispr' } });
    const viewing = screen.getByRole('region', { name: 'Vous regardez :' });
    expect(viewing).toHaveTextContent('CRISPR');
    expect(within(viewing).getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Expliquez-moi cet exploit.',
      'Pourquoi cet exploit est-il important ?',
      'Quels exploits sont liés à celui-ci ?',
      'Que puis-je découvrir dans ce domaine ?',
    ]);
    fireEvent.click(within(viewing).getByRole('button', { name: 'Pourquoi cet exploit est-il important ?' }));
    await waitFor(() => expect(answers()).toHaveLength(1));
    expect(within(answers()[0]!).getByRole('heading', { name: /CRISPR/ })).toBeInTheDocument();
  });

  it('"Comprendre un exploit" explains the achievement the visitor is looking at', async () => {
    mount({ context: { currentAchievementId: 'ach-2015-ligo' } });
    fireEvent.click(screen.getByRole('button', { name: /Comprendre un exploit/ }));
    await waitFor(() => expect(answers()).toHaveLength(1));
    expect(within(answers()[0]!).getByRole('heading', { name: /LIGO/ })).toBeInTheDocument();
  });

  it('lets another museum replace the welcome sentences', () => {
    mount({ welcome: { title: { fr: 'Bienvenue à la Cité des Sciences.' }, text: { fr: 'Je suis votre guide.' } } });
    expect(screen.getByRole('heading', { name: 'Bienvenue à la Cité des Sciences.' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Bonjour !' })).not.toBeInTheDocument();
  });
});

describe('conversation', () => {
  it('answers with a record: year, title, domain, status, sources — and nothing technical', async () => {
    mount({ onNavigate: vi.fn() });
    askQuestion('Parle-moi des vaccins à ARN messager');
    const answer = await screen.findByRole('article');
    expect(within(answer).getByRole('heading', { name: /ARN messager/ })).toBeInTheDocument();
    expect(answer.querySelector('.muse-ref__year')).toHaveTextContent('2020');
    // Domain from the host's metadata, written as text; status written too.
    expect(answer.querySelector('.muse-ref--heading')).toHaveClass('muse-ref--sante', 'muse-ref--historical');
    expect(answer.querySelector('.muse-domain')).toHaveTextContent('Santé');
    expect(answer).toHaveTextContent('Exploit historique');
    // The short direct answer comes first.
    expect(answer.querySelector('.muse-answer > :nth-child(2)')).toHaveClass('muse-lead');
    expect(within(answer).getByText(/Sources \(\d+\)/)).toBeInTheDocument();
    for (const link of within(answer).getAllByRole('link', { hidden: true })) expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    // Related entries are optional reading, folded.
    const more = answer.querySelector<HTMLDetailsElement>('details.muse-details--more')!;
    expect(more).not.toHaveAttribute('open');
    // Each related entry is a card: its reference, then the museum's description, source and two ways forward.
    const card = more.querySelector<HTMLDetailsElement>('details.muse-card')!;
    expect(card).not.toHaveAttribute('open');
    expect(within(card).getByRole('button', { name: 'Expliquer cet exploit', hidden: true })).toBeInTheDocument();
    expect(within(card).getByRole('button', { name: 'Voir cet exploit', hidden: true })).toBeInTheDocument();
    expect(card.querySelector('.muse-card__source')).toHaveTextContent(/^Source :/);
    // Few actions, and no engine name, routing reason or timing in the conversation.
    const actions = within(answer.querySelector<HTMLElement>(':scope > .muse-actions')!).getAllByRole('button').map((button) => button.textContent);
    expect(actions).toEqual(['Voir cet exploit', 'Expliquer simplement', 'En savoir plus']);
    expect(answer).not.toHaveTextContent(/ECO|SMART|Gemini|moteur|modèle|\d ms/i);
  });

  it('shows an unknown domain neutrally, with the museum category as its label', async () => {
    mount();
    askQuestion('télescope James Webb');
    const answer = await screen.findByRole('article');
    expect(answer.querySelector('.muse-ref--heading')).toHaveClass('muse-ref--neutral');
    expect(answer.querySelector('.muse-domain')).toHaveTextContent('Espace');
  });

  it('"Expliquer simplement" and "En savoir plus" stay on the same achievement', async () => {
    mount();
    askQuestion('CRISPR');
    const answer = await screen.findByRole('article');
    fireEvent.click(within(answer).getByRole('button', { name: 'Expliquer simplement' }));
    await waitFor(() => expect(answers()).toHaveLength(2));
    expect(within(answers()[1]!).getByRole('heading', { name: /CRISPR/ })).toBeInTheDocument();
    // Only the latest answer carries the follow-up actions.
    expect(within(answers()[0]!).queryByRole('button', { name: 'Expliquer simplement' })).not.toBeInTheDocument();
    fireEvent.click(within(answers()[1]!).getByRole('button', { name: 'En savoir plus' }));
    await waitFor(() => expect(answers()).toHaveLength(3));
    expect(within(answers()[2]!).getByRole('heading', { name: /CRISPR/ })).toBeInTheDocument();
    expect(answers()[2]!.textContent!.length).toBeGreaterThan(answers()[1]!.textContent!.length);
  });

  it('declines unrelated questions explicitly, without sources', async () => {
    mount();
    askQuestion('Quel temps fait-il demain ?');
    const answer = await screen.findByRole('article');
    expect(answer).toHaveTextContent('Hors du contenu du musée');
    expect(answer).toHaveTextContent('je préfère ne rien inventer');
    expect(within(answer).queryByText(/Sources/)).not.toBeInTheDocument();
  });

  it('renders timelines with the museum time reference and comparisons side by side', async () => {
    mount({ defaultLanguage: 'en' });
    askQuestion('What happened between 2022 and 2030?', 'Your question');
    const timeline = await screen.findByRole('article');
    const list = timeline.querySelector('.muse-entrylist--timeline')!;
    expect(list.querySelectorAll('.muse-tl--historical').length).toBeGreaterThan(1);
    expect(list.querySelectorAll('.muse-tl--future-scenario').length).toBeGreaterThan(0);
    // The 2026 reference sits exactly between what happened and what is imagined.
    const marker = list.querySelector('.muse-timeref')!;
    expect(marker).toHaveTextContent('2026');
    expect(marker.previousElementSibling).toHaveClass('muse-tl--historical');
    expect(marker.nextElementSibling).toHaveClass('muse-tl--future-scenario');

    askQuestion('Compare CRISPR and AlphaFold', 'Your question');
    await waitFor(() => expect(answers()).toHaveLength(2));
    expect(answers()[1]!.querySelectorAll('.muse-compare__col')).toHaveLength(2);
    expect(within(answers()[1]!).getAllByText('Theme')).toHaveLength(2);
  });

  it('keeps the thread, asks when a follow-up is ambiguous, and opens a list entry on selection', async () => {
    mount({ defaultLanguage: 'en' });
    askQuestion('What is CRISPR?', 'Your question');
    await screen.findByRole('article');
    askQuestion('What is its impact?', 'Your question');
    await waitFor(() => expect(answers()).toHaveLength(2));
    expect(answers()[1]).toHaveTextContent('CRISPR');
    askQuestion('What happened between 2015 and 2018?', 'Your question');
    await waitFor(() => expect(answers()).toHaveLength(3));
    askQuestion('What is its impact?', 'Your question');
    await waitFor(() => expect(answers()).toHaveLength(4));
    expect(answers()[3]).toHaveTextContent('Clarification needed');
    fireEvent.click(answers()[3]!.querySelector<HTMLButtonElement>('button.muse-entryrow')!);
    await waitFor(() => expect(answers()).toHaveLength(5));
    expect(answers()[4]!.querySelector('h4.muse-ref__title')).toBeInTheDocument();
  });

  it('says what went wrong and retries the same question', async () => {
    mount({ defaultLanguage: 'en' });
    vi.spyOn(MuseumKeywordIndex.prototype, 'search').mockImplementationOnce(() => {
      throw new Error('boom');
    });
    askQuestion('What is CRISPR?', 'Your question');
    expect(await screen.findByRole('alert')).toHaveTextContent('could not be prepared');
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await waitFor(() => expect(screen.getByRole('article')).toHaveTextContent('CRISPR-Cas9'));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('starts a new conversation from the settings and forgets the previous topic', async () => {
    mount({ defaultLanguage: 'en' });
    askQuestion('What is CRISPR?', 'Your question');
    await screen.findByRole('article');
    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    fireEvent.click(screen.getByRole('button', { name: 'New conversation' }));
    await waitFor(() => expect(answers()).toHaveLength(0));
    expect(screen.getByRole('heading', { name: 'Hello!' })).toBeInTheDocument();
    askQuestion('What is its impact?', 'Your question');
    expect(await screen.findByRole('article')).not.toHaveTextContent('CRISPR');
  });
});

describe('host integration', () => {
  it('hands the route, domain, year and 3D location back through onNavigate', async () => {
    const onNavigate = vi.fn();
    const location = { scene: 'galerie-espace', layer: 'niveau-2', position: [4, 0, -2] };
    const records: HostMuseumRecord[] = SAMPLE_ACHIEVEMENTS.map((r) => (r.id === 'ach-2021-jwst' ? { ...r, location, domain: 'technologies' } : r));
    mount({ onNavigate, knowledgeBase: records });
    askQuestion('télescope James Webb');
    const answer = await screen.findByRole('article');
    fireEvent.click(within(answer.querySelector<HTMLElement>(':scope > .muse-actions')!).getByRole('button', { name: 'Voir cet exploit' }));
    expect(onNavigate).toHaveBeenCalledWith('/exhibition/space/ach-2021-jwst', {
      achievementId: 'ach-2021-jwst',
      exhibitionId: 'space',
      domain: 'technologies',
      year: 2021,
      scene: 'galerie-espace',
      location,
    });
    // A short confirmation tells the visitor the museum was asked to show it.
    expect(document.querySelector('.muse-navnote')).toHaveTextContent(/^Ouverture dans le musée : .*James Webb/);
  });

  it('keeps typed keys away from the host and tells it when the guide has the keyboard', () => {
    const onFocusChange = vi.fn();
    const hostKeys: string[] = [];
    const listen = (event: KeyboardEvent) => hostKeys.push(event.key);
    document.addEventListener('keydown', listen);
    render(
      <div>
        <button type="button">scène</button>
        <MuseAIProvider knowledgeBase={SAMPLE_ACHIEVEMENTS} exhibitions={SAMPLE_EXHIBITIONS} storageNamespace={`keys-${ns++}`} cloudEndpoint={null} onFocusChange={onFocusChange}>
          <MuseAssistant />
        </MuseAIProvider>
      </div>,
    );
    const field = screen.getByLabelText('Votre question');
    field.focus();
    expect(onFocusChange).toHaveBeenLastCalledWith(true);
    // Movement keys typed in the guide do not reach the host's listener; Escape and Tab still do.
    fireEvent.keyDown(field, { key: 'z' });
    fireEvent.keyDown(field, { key: 'ArrowUp' });
    fireEvent.keyDown(field, { key: 'Escape' });
    expect(hostKeys).toEqual(['Escape']);
    screen.getByRole('button', { name: 'scène' }).focus();
    expect(onFocusChange).toHaveBeenLastCalledWith(false);
    fireEvent.keyDown(screen.getByRole('button', { name: 'scène' }), { key: 'z' });
    expect(hostKeys).toEqual(['Escape', 'z']);
    expect(onFocusChange).toHaveBeenCalledTimes(2);
    document.removeEventListener('keydown', listen);
  });

  it('lets the host choose the stacking order of the floating guide', () => {
    mount({}, <FloatingAssistant zIndex={40} />);
    expect(document.querySelector<HTMLElement>('.muse-floating')!.style.getPropertyValue('--muse-z-index')).toBe('40');
  });

  it('hides navigation when the host provides no callback', async () => {
    mount();
    askQuestion('télescope James Webb');
    await screen.findByRole('article');
    expect(screen.queryByRole('button', { name: 'Voir cet exploit' })).not.toBeInTheDocument();
  });

  it('follows the visitor through the museum: context changes keep the conversation', async () => {
    const view = mount({ context: { currentAchievementId: 'ach-2015-ligo' } });
    fireEvent.click(screen.getByRole('button', { name: 'Expliquez-moi cet exploit.' }));
    await waitFor(() => expect(answers()).toHaveLength(1));
    // Talking about the entry in view: no reminder needed.
    expect(screen.queryByRole('region', { name: 'Vous regardez :' })).not.toBeInTheDocument();

    // The visitor walks to another entry: same conversation, one question about the new one.
    view.rerender(
      <MuseAIProvider knowledgeBase={SAMPLE_ACHIEVEMENTS} exhibitions={SAMPLE_EXHIBITIONS} domainMap={DOMAINS} storageNamespace="ctx" cloudEndpoint={null} context={{ currentAchievementId: 'ach-2012-crispr' }}>
        <MuseAssistant />
      </MuseAIProvider>,
    );
    expect(answers()).toHaveLength(1);
    const next = await screen.findByRole('region', { name: 'Vous regardez :' });
    expect(next).toHaveTextContent('CRISPR');
    expect(within(next).getAllByRole('button')).toHaveLength(1);
    fireEvent.click(within(next).getByRole('button', { name: 'Expliquez-moi cet exploit.' }));
    await waitFor(() => expect(answers()).toHaveLength(2));
    expect(within(answers()[1]!).getByRole('heading', { name: /CRISPR/ })).toBeInTheDocument();
  });

  it('follows the host theme and offers no theme choice then', () => {
    const view = mount({ theme: { scheme: 'dark' } });
    const region = screen.getByRole('region', { name: 'Guide MUSE' });
    expect(region).toHaveAttribute('data-scheme', 'dark');
    openSettings();
    expect(screen.queryByLabelText('Apparence')).not.toBeInTheDocument();
    view.rerender(
      <MuseAIProvider knowledgeBase={SAMPLE_ACHIEVEMENTS} storageNamespace="theme" cloudEndpoint={null} theme={{ scheme: 'light' }}>
        <MuseAssistant />
      </MuseAIProvider>,
    );
    expect(screen.getByRole('region', { name: 'Guide MUSE' })).toHaveAttribute('data-scheme', 'light');
  });

  it('lets the visitor choose the appearance when it runs on its own', async () => {
    mount();
    const region = screen.getByRole('region', { name: 'Guide MUSE' });
    expect(region).toHaveAttribute('data-scheme', 'auto');
    openSettings();
    fireEvent.change(screen.getByLabelText('Apparence'), { target: { value: 'dark' } });
    await waitFor(() => expect(region).toHaveAttribute('data-scheme', 'dark'));
  });

  it('switches language from the settings, and direction, without touching the host page', async () => {
    mount();
    openSettings();
    fireEvent.change(screen.getByLabelText('Langue'), { target: { value: 'ar' } });
    const root = document.querySelector('section.muse-ai')!;
    await waitFor(() => expect(root).toHaveAttribute('dir', 'rtl'));
    expect(root).toHaveAttribute('lang', 'ar');
    fireEvent.click(screen.getByRole('button', { name: 'العودة إلى المحادثة' }));
    expect(screen.getByLabelText('سؤالكم')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'مرحباً!' })).toBeInTheDocument();
    expect(document.documentElement.getAttribute('dir')).toBeNull();
    expect(document.body.getAttribute('style')).toBeNull();
  });

  it('follows the host language', () => {
    mount({ language: 'en' });
    expect(screen.getByRole('heading', { name: 'Hello!' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Discover the museum/ })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Guide language' })).toHaveValue('en');
  });

  it('labels Hassaniya support as provisional', async () => {
    mount({ defaultLanguage: 'mey' });
    expect(await screen.findByText(/دعم الحسانية تجريبي/)).toBeInTheDocument();
  });

  it('shares one conversation between the embedded and the floating mounts', async () => {
    mount({}, (
      <>
        <MuseAssistant />
        <FloatingAssistant />
      </>
    ));
    askQuestion('télescope James Webb');
    await screen.findByRole('article');
    const launcher = screen.getByRole('button', { name: 'Ouvrir le guide MUSE' });
    expect(launcher).toHaveTextContent('Guide MUSE');
    fireEvent.click(launcher);
    const dialog = await screen.findByRole('dialog', { name: 'Guide MUSE' });
    expect(within(dialog).getByRole('article')).toHaveTextContent('James Webb');
    expect(within(dialog).getByLabelText('Votre question')).toHaveFocus();
    expect(within(dialog).getByRole('button', { name: 'Fermer le guide' })).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByRole('button', { name: 'Ouvrir le guide MUSE' })).toHaveFocus();
  });

  it('accepts a completely different knowledge base', async () => {
    const other: HostMuseumRecord[] = [
      { id: 'x1', title: { fr: 'Imprimerie de Gutenberg' }, description: { fr: 'Les caractères mobiles diffusent le livre.' }, year: 1450, category: 'livres' },
    ];
    mount({ knowledgeBase: other, exhibitions: undefined });
    askQuestion('imprimerie Gutenberg');
    const answer = await screen.findByRole('article');
    expect(answer).toHaveTextContent('Gutenberg');
    expect(answer).toHaveTextContent("Aucune source n'est renseignée");
  });
});

describe('settings, offline status and technical information', () => {
  it('reports honest status: nothing verified means no "available offline" claim', async () => {
    let ctx: ReturnType<typeof useMuseAI> | null = null;
    const Probe = () => {
      ctx = useMuseAI();
      return null;
    };
    mount({}, (
      <>
        <Probe />
        <MuseAssistant />
      </>
    ));
    await waitFor(() => expect(ctx!.offlineReadiness).toBe('session-only'));
    expect(screen.queryByText('Disponible hors connexion')).not.toBeInTheDocument();
    // The test browser has no network and no Service Worker: the indicator says exactly that.
    expect(document.querySelector('.muse-offline')).toHaveTextContent(ctx!.isOnline ? 'Guide prêt' : 'Hors connexion — gardez cette page ouverte');
    expect(document.querySelector('.muse-offline')).not.toHaveClass('muse-offline--verified');
    expect(ctx!.semanticPack.state).toBe('not-installed');
    expect(ctx!.cloudEnabled).toBe(false);
    expect(ctx!.metrics.semanticPack.kind).toBe('declared');
  });

  it('settings hold six plain things; engines and the optional model stay under "Informations techniques"', async () => {
    let ctx: ReturnType<typeof useMuseAI> | null = null;
    const Probe = () => {
      ctx = useMuseAI();
      return null;
    };
    mount({}, (
      <>
        <Probe />
        <MuseAssistant />
      </>
    ));
    openSettings();
    const panel = document.querySelector<HTMLElement>('.muse-panel')!;
    expect(within(panel).getByLabelText('Langue')).toBeInTheDocument();
    expect(within(panel).getByLabelText('Apparence')).toBeInTheDocument();
    expect(within(panel).getByRole('heading', { name: 'Assistance en ligne' })).toBeInTheDocument();
    expect(within(panel).getByRole('heading', { name: 'Contenu hors connexion' })).toBeInTheDocument();
    expect(within(panel).getByRole('button', { name: 'Nouvelle conversation' })).toBeInTheDocument();
    const technical = within(panel).getByText('Informations techniques').closest('details')!;
    expect(technical).not.toHaveAttribute('open');
    // Nothing is measured or shown until the section is opened.
    expect(technical.querySelector('table')).toBeNull();
    expect(within(technical).getByRole('radio', { name: /Automatique \(recommandé\)/ })).toBeChecked();
    // Asking to activate never starts the download: the size is shown and a second tap is needed.
    const install = vi.spyOn(ctx!, 'installSemanticPack');
    const activate = within(technical).getByRole('button', { name: 'Activer la recherche avancée' });
    if (!activate.hasAttribute('disabled')) {
      fireEvent.click(activate);
      expect(within(technical).getByRole('alertdialog')).toHaveTextContent(/Télécharger/);
      fireEvent.click(within(technical).getByRole('button', { name: 'Pas maintenant' }));
      expect(within(technical).queryByRole('alertdialog')).not.toBeInTheDocument();
    }
    expect(install).not.toHaveBeenCalled();
    expect(ctx!.semanticPack.state).toBe('not-installed');
  });

  it('records real measurements in "Informations techniques"', async () => {
    mount();
    askQuestion('télescope James Webb');
    await screen.findByRole('article');
    openSettings();
    const technical = screen.getByText('Informations techniques').closest('details')!;
    technical.open = true;
    fireEvent(technical, new Event('toggle'));
    const row = (name: string) => within(technical).getByRole('rowheader', { name }).closest('tr')!;
    await waitFor(() => expect(row('Questions traitées')).toHaveTextContent('1 — ECO 1 · SMART 0 · Cloud 0'));
    expect(row('Requêtes réseau vers l’assistance en ligne')).toHaveTextContent('0');
    expect(row('Moteur utilisé (dernière réponse)')).toHaveTextContent('Moteur ECO');
    expect(row('Traitement')).toHaveTextContent('Traitement local');
    expect(row('Modèle de recherche avancée')).toHaveTextContent('annoncé');
    // The routing decision of each recent answer is here, not in the conversation.
    const recent = technical.querySelector('.muse-techanswers li')!;
    expect(recent).toHaveTextContent('Moteur ECO');
    expect(recent).toHaveTextContent('aucun modèle ni réseau nécessaire');
    expect(recent).toHaveTextContent(/ECO \d/);
    expect(within(technical).getByText('Défi partenaire · IA frugale')).toBeInTheDocument();
  });

  it('handles browsers without voice support: text input keeps working', async () => {
    mount();
    expect(screen.queryByRole('button', { name: 'Dicter la question' })).not.toBeInTheDocument();
    expect(screen.getByText(/La dictée vocale n'est pas disponible/)).toBeInTheDocument();
    askQuestion('CRISPR');
    expect(await screen.findByRole('article')).toHaveTextContent('CRISPR');
  });

  it('asks consent before using browser speech recognition that may leave the device', async () => {
    const start = vi.fn();
    class FakeRecognition {
      lang = '';
      continuous = false;
      interimResults = false;
      onresult = null;
      onerror = null;
      onend = null;
      start = start;
      stop = vi.fn();
      abort = vi.fn();
    }
    (window as unknown as Record<string, unknown>).webkitSpeechRecognition = FakeRecognition;
    try {
      mount();
      fireEvent.click(screen.getByRole('button', { name: 'Dicter la question' }));
      expect(await screen.findByRole('alertdialog')).toHaveTextContent('service en ligne');
      expect(start).not.toHaveBeenCalled();
      fireEvent.click(screen.getByRole('button', { name: 'Activer la dictée' }));
      expect(start).toHaveBeenCalledTimes(1);
    } finally {
      delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    }
  });
});

describe('local persistence (IndexedDB)', () => {
  it('restores the conversation and preferences, and erases them on request', async () => {
    const view = mount({ storageNamespace: 'persist' });
    askQuestion('CRISPR');
    await screen.findByRole('article');
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    view.unmount();

    render(
      <MuseAIProvider knowledgeBase={SAMPLE_ACHIEVEMENTS} storageNamespace="persist" cloudEndpoint={null}>
        <MuseAssistant />
      </MuseAIProvider>,
    );
    expect(await screen.findByRole('article')).toHaveTextContent('CRISPR');

    openSettings();
    fireEvent.click(screen.getByRole('button', { name: 'Effacer toutes les données locales de MUSE' }));
    expect(await screen.findByText('Données locales effacées.')).toBeInTheDocument();
    await waitFor(async () => expect(await new KeyValueStore('persist-db').get('conversation')).toBeUndefined());
  });

  it('keeps working when IndexedDB is unavailable', async () => {
    const store = new KeyValueStore('no-idb');
    const original = globalThis.indexedDB;
    // @ts-expect-error simulate a browser without IndexedDB
    delete globalThis.indexedDB;
    try {
      await store.set('k', 1);
      expect(await store.get('k')).toBe(1);
    } finally {
      globalThis.indexedDB = original;
    }
  });
});
