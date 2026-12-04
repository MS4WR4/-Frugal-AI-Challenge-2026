# Integrating MUSE into the museum application

Audience: the developer of the museum application (React 18 or 19, 2D or 3D).

**Status.** The module has been tested in its own demo bench and in one minimal, separate host
with its own styles and theme (`host-fixture/`). It has **not** been integrated into the real
Musée de l'Humanité application: section 15 lists what to check when it is.

## 0. The short version

One provider, one component. Everything else in this document is optional detail.

```tsx
import { MuseAIProvider, FloatingAssistant } from './modules/muse-ai';

<MuseAIProvider
  knowledgeBase={museumRecords}          // the museum's content (section 7)
  context={{ currentAchievementId }}     // where the visitor is (section 8)
  onNavigate={(route, target) => …}      // open an achievement, 2D or 3D (section 9)
  language={language}                    // the museum's language
  theme={{ scheme: theme }}              // the museum's light / dark
>
  <MuseumApplication />
  <FloatingAssistant />                  {/* or <MuseAssistant variant="embedded" /> anywhere */}
</MuseAIProvider>
```

What the visitor gets: a greeting, three ways to start (« Découvrir le musée », « Comprendre un
exploit », « Guider ma visite »), a conversation, a question field with microphone and send, a
language control, a settings button and one line saying whether the guide is available offline.
Engines, models, routing and measurements never appear in that interface; they live under
Settings → « Informations techniques ». No page, route, sidebar or dashboard is added to the
museum, no global CSS, no Service Worker.

## 1. Required files

| Copy | To | Notes |
|---|---|---|
| `src/modules/muse-ai/` | anywhere in the museum's `src/` | The whole module. It imports nothing outside its own folder. |
| `public/muse-ai/embeddings/` | the museum's `public/muse-ai/embeddings/` | Only for the optional advanced search. **Must be regenerated for the real data** (section 10). |
| `scripts/prepare-assets.ts`, `scripts/generate-embeddings.ts` | the museum's `scripts/` | Adjust the two relative import paths at the top if the module lives elsewhere. |
| `api/ai/generate.ts`, `api/ai/health.ts` | the museum's `api/ai/` | Only for the optional online assistance (Vercel functions). |

Do **not** copy `src/demo/`, `host-fixture/`, `src/main.tsx`, `index.html` or the Vite configs:
they are the test benches.

## 2. Dependencies

```bash
npm install minisearch@^7.2.0 @huggingface/transformers@^4.3.2
npm install -D tsx          # to run the two scripts
npm install @google/genai@^3.7.0 && npm install -D @vercel/node   # only with online assistance
```

`react` and `react-dom` (18 or 19) come from the host. No CSS framework, icon library, font
package, router or state library is required; icons are inline SVG. The bundler must support
`new Worker(new URL('./file.ts', import.meta.url), { type: 'module' })` (Vite and webpack 5 do).

## 3. Public React exports

Import only from the module's `index.ts`:

```ts
import {
  MuseAIProvider,     // state, engines, storage — mount once
  MuseAssistant,      // the guide's interface, embedded where you put it
  FloatingAssistant,  // launcher + dialog containing the same MuseAssistant
  useMuseAI,          // optional: ask(), messages, metrics… from your own components
  adaptMuseumData,    // the data adapter, if you want to validate data yourself
  pickText,
  MUSEUM_DOMAINS,     // ['technologies', 'sante', 'energie', 'transport', 'societe']
  type MuseAIProviderProps,
  type MuseAssistantProps, type FloatingAssistantProps,   // mounting options
  type HostMuseumRecord, type MuseumExhibition, type MuseumSource,   // museum knowledge
  type MuseumAchievement, type AchievementStatus,                    // achievement metadata
  type MuseumDomainId,                                               // domain identifiers
  type MuseumContextState,                                           // museum context
  type MuseAITheme, type SchemePreference,                           // theme configuration
  type NavigationAction, type NavigationTarget, type MuseumLocation, // navigation
  type SupportedLanguage,
} from './modules/muse-ai';
```

## 4. Floating mounting

```tsx
import { FloatingAssistant, MuseAIProvider } from './modules/muse-ai';
import { museumRecords, exhibitions } from './museAiData';   // section 7

export function App() {
  const { language, setLanguage } = useMuseumLanguage();   // your own state
  const { theme } = useMuseumTheme();                       // 'light' | 'dark'
  const where = useWhereVisitorIs();                        // section 8

  return (
    <MuseAIProvider
      knowledgeBase={museumRecords}
      exhibitions={exhibitions}
      language={language}                 // omit both to let the module manage language
      onLanguageChange={setLanguage}
      theme={{ scheme: theme }}           // section 6
      context={where}
      onNavigate={handleMuseumNavigation} // section 9
    >
      <MuseumApplication />
      <FloatingAssistant />               {/* position="bottom-start" and label="…" are optional */}
    </MuseAIProvider>
  );
}
```

`FloatingAssistant` props, all optional:

| Prop | Default | Purpose |
|---|---|---|
| `position` | `'bottom-end'` | corner of the viewport: bottom right in French, bottom left in Arabic; or `'bottom-start'` |
| `label` | « Guide MUSE » | text of the launcher |
| `zIndex` | `2147483000` | stacking order above the museum (a 3D canvas, your own overlays). The CSS variable `--muse-z-index` on an ancestor does the same |
| `portalTarget` | none | renders the launcher and dialog into this element instead of in place; it must sit inside the part of the page that carries the museum tokens |

The launcher is an ink button in the Guide style with two lines: « Guide MUSE » and
« Posez une question ». The dialog is 26 × 42 rem, full-screen
under 30 rem, follows the visual viewport on phones (the question field stays above the
keyboard), traps focus, closes with Escape or its close button and returns focus to the
launcher. It leaves with a 140 ms fade (none with reduced motion). It also closes itself when the visitor follows a "Voir cet exploit" link, so it never
stays over the place it just pointed to.

`FloatingAssistant` renders where you place it, **without a portal**, so it inherits the theme
tokens of its ancestors. If you portal it yourself, portal it into an element that carries the
museum tokens.

## 5. Embedded mounting

The same component, anywhere inside the provider — a page, an exhibition panel, an achievement
popout, a guide space. It takes the size of its container (minimum height 24 rem):

```tsx
<aside style={{ width: 360, height: 560 }}>
  <MuseAssistant variant="embedded" />
</aside>
```

`MuseAssistant` props, all optional: `variant` (`'embedded'` by default; `'floating'` is what
`FloatingAssistant` uses), `className`, `autoFocus` (focus the question field on mount),
`onClose` (shows a close button and calls you back) and `isolateKeyboard` (default `true`,
section 9).

Embedded and floating mounts share everything the provider holds: conversation, engines, museum
knowledge, the advanced-search model instance, language, offline state, preferences and
measurements. Mounting several costs no second index or model.

Keep `knowledgeBase` and `exhibitions` referentially stable (module-level constants or
`useMemo`): a new array rebuilds the search index.

### Provider props

| Prop | Default | Purpose |
|---|---|---|
| `knowledgeBase` | — (required) | `HostMuseumRecord[]` |
| `exhibitions` | derived from categories | titles, domains and destinations of exhibitions |
| `domainMap` | `{}` | maps your category or exhibition ids to the five official domains |
| `historicalCutoffYear` | `2026` | the museum's temporal reference; later entries are always "imagined" |
| `language` / `onLanguageChange` | internal state, French | controlled language (`fr`, `en`, `ar`, `mey`) |
| `defaultLanguage` | `'fr'` | when uncontrolled |
| `theme` | follows the device | `{ scheme: 'light' \| 'dark' }` when the museum controls the theme |
| `context` | `{}` | where the visitor is (section 8) |
| `onNavigate(route, target)` | none → no navigation buttons | section 9 |
| `onFocusChange(focused)` | none | called when keyboard focus enters or leaves the guide (section 9) |
| `welcome` | « Bonjour ! » / « Je suis votre guide. Que souhaitez-vous découvrir aujourd’hui ? » | `{ title, text }` per language, to replace the two welcome sentences |
| `defaultMode` | `'auto'` | `auto`, `eco`, `smart`, `cloud` — the router is automatic; visitors only meet this choice under « Informations techniques » |
| `assetBasePath` | `'/muse-ai'` | where `embeddings/` and `ort/` are served |
| `cloudEndpoint` | `'/api/ai'` | `null` removes every online option from the interface |
| `modelBaseUrl` | Hugging Face Hub | self-host the model (section 10) |
| `storageNamespace` | `'muse-ai'` | prefix of the IndexedDB database and caches |
| `synonyms` | `[]` | extra groups of equivalent terms, e.g. `[['IA', 'intelligence artificielle']]` |

## 6. Theme integration and CSS variable inheritance

The module reads the museum's own CSS variables from whatever ancestor defines them, and falls
back to the charter's values. It never writes to `:root`, `<html>` or `<body>`.

```css
.muse-ai {
  --muse-bg: var(--museum-bg, #F7F6F2);
  --muse-ink: var(--museum-ink, #1B1B1A);
  /* …same pattern for every token */
}
```

Tokens read: `--museum-bg`, `--museum-ink`, `--museum-muted`, `--museum-panel`, `--museum-line`,
`--museum-future-hatch`, `--museum-time-bd`, `--museum-time-bg`, `--museum-time-text`,
`--tech-bd/-bg`, `--sante-bd/-bg`, `--energie-bd/-bg`, `--transport-bd/-bg`, `--societe-bd/-bg`,
`--challenge-bg`, `--challenge-bd`, `--challenge-muted`, and `--museum-font` for the typeface.

- **The museum defines these tokens** (as the charter says): nothing else to do for colours. When
  the museum switches light/dark it changes its tokens, and the module follows.
- **Also pass `theme={{ scheme }}`**: it tells the module which scheme is on (native form
  controls, fallbacks for any token you did not define) and removes the visitor's own
  « Apparence » setting, so there is no competing theme state.
- **Without tokens and without `theme.scheme`** (the module on its own), the charter's light or
  dark values are used according to the device, and the visitor can choose in the settings.
- **Font.** The module asks for `var(--museum-font)`, then `'Inter'`, then system fonts. It ships
  no font file: the museum already loads Inter. The demo bench bundles Inter locally
  (`src/demo/fonts/`, SIL OFL 1.1) to show the intended result.

Isolation: every class starts with `muse-` and every rule is scoped under `.muse-ai`. A scoped
normalisation (specificity of one class) keeps host element rules such as
`p { margin: 1rem }` or `button { text-transform: uppercase }` from leaking in; nothing leaks
out. A host rule that targets descendants through one of its own classes (`.app p { … }`) can
still reach inside: that cannot be prevented without Shadow DOM.

Prop-based overrides exist for hosts without CSS variables: `theme.background`, `surface`,
`text`, `mutedText`, `border`, `radius`, `fontFamily`. Design rules: [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

## 7. Museum data adapter

Only `id`, `title`, `description`, `year`, `category` are required:

```ts
import type { HostMuseumRecord, MuseumExhibition } from './modules/muse-ai';
import { museumItems, museumRooms } from './data';   // the museum's own data

export const museumRecords: HostMuseumRecord[] = museumItems.map((item) => ({
  id: item.slug,                                     // the museum's real achievement id
  title: { fr: item.titre, en: item.title_en, ar: item.title_ar },   // any subset of fr/en/ar/mey
  description: { fr: item.texte },
  simpleDescription: { fr: item.resume },            // used by "Expliquer simplement"
  year: item.annee,
  category: item.theme,                              // free string
  domain: item.domaine,                              // 'technologies' | 'sante' | 'energie' | 'transport' | 'societe'
  exhibitionId: item.salle,                          // optional, defaults to category
  route: `/exploits/${item.slug}`,                   // 2D: a URL
  location: { scene: item.salle, layer: item.calque, position: item.position },   // 3D: anything
  keywords: { fr: item.motsCles },
  sources: item.sources.map((s, i) => ({ id: `${item.slug}-${i}`, label: s.titre, organization: s.editeur, year: s.annee, url: s.url })),
  relatedIds: item.liens,                            // shown under « Voir aussi » and used for related questions
  status: item.imagine ? 'future-scenario' : 'historical',
}));

export const exhibitions: MuseumExhibition[] = museumRooms.map((room) => ({
  id: room.id,
  title: { fr: room.nom },
  domain: room.domaine,
  route: `/expositions/${room.id}`,
}));
```

Worth knowing:

- **Domains come from metadata only**: the record's `domain`, else `domainMap[exhibitionId]` or
  `domainMap[category]`, else the entry is shown neutrally with its category name. The module
  never guesses a domain from the text. A value outside the five official ids is ignored.
- **Status is yours.** `status` is kept as given; in addition, a record dated after
  `historicalCutoffYear` is always treated as imagined, whatever it says.
- Records without id, title or year are skipped; missing languages fall back (Hassaniya →
  Arabic → French → English); source URLs that are not `http(s)` are dropped.

## 8. Context integration

Tell the guide where the visitor is; update it as they move:

```tsx
<MuseAIProvider context={{
  currentExhibitionId: room?.id,        // current exhibition
  currentAchievementId: item?.slug,     // current achievement
  currentTimelineYear: year,            // current year, if the museum has a timeline
  currentDomain: room?.domaine,         // current domain
  currentScene: scene?.id,              // current 3D scene (free-form, passed through)
}} …>
```

What the guide does with it:

- **Current achievement.** The welcome screen shows it under « Vous regardez : » with its
  questions first — « Expliquez-moi cet exploit. », « Pourquoi cet exploit est-il
  important ? », « Quels exploits sont liés à celui-ci ? » and, when its domain is known,
  « Que puis-je découvrir dans ce domaine ? ». « Comprendre un exploit » explains it directly,
  and typed questions such as "this achievement" or « et son impact ? » refer to it. If the
  visitor moves to another achievement during a conversation, one line appears above the
  question field with a single question; the conversation is kept.
- **No current achievement.** « Comprendre un exploit » does not guess: the guide shows five
  achievements to choose from (those of the current exhibition or domain first).
- **Current exhibition.** « Où commencer ma visite ? » and « Je ne sais pas encore » start
  with the first achievements of that exhibition; without one, of the museum.
- **Current scene** is stored with the context for your own use (`useMuseAI().context`); the
  guide does not interpret it.

A context change never resets the conversation and never rebuilds the index or reloads a
model. Current language and theme are the `language` and `theme` props.

## 9. Navigation callback — 2D and 3D

The module never navigates by itself. It shows « Voir cet exploit » (or the exhibition's name)
only when `onNavigate` is provided, and only for entries of the current knowledge base.

```ts
onNavigate?: (route: string, target: NavigationTarget) => void;

interface NavigationTarget {
  achievementId?: string;
  exhibitionId?: string;
  domain?: MuseumDomainId;
  year?: number;
  scene?: string;              // `location.scene`, when it is a string
  location?: MuseumLocation;   // your record's `location`, untouched
}
```

2D museum, any router:

```tsx
onNavigate={(route) => navigate(route)}            // react-router, Next, TanStack… or location.assign
```

3D museum — no URL needed. Give records a `location` (free-form: `scene`, `layer`, `position`
and any other field); `route` is then the record id:

```tsx
onNavigate={(_route, target) => {
  if (target.location?.scene) scene.goTo(target.location.scene, { layer: target.location.layer });
  if (target.location?.position) camera.flyTo(target.location.position);
  if (target.achievementId) ui.openAchievement(target.achievementId);
}}
```

The module requires no router and no state library, and its AI core does not know which of the
two presentations it runs in. After each call the visitor sees « Ouverture dans le musée : … »
for a few seconds: the guide reports that it asked, not that the museum arrived.

### Keyboard and movement controls (3D)

The guide is plain DOM laid over the scene: it needs no canvas, WebGL or 3D engine of its own.
Two mechanisms keep typing from moving the visitor:

1. **Keys typed in the guide do not reach your listeners.** Every `MuseAssistant` stops the
   propagation of `keydown` and `keyup` (except Escape and Tab), so listeners in the bubbling
   phase on `window` or `document` — the usual place for WASD / arrow controls — never see
   them. `isolateKeyboard={false}` turns this off.
2. **You are told who has the keyboard.** `onFocusChange(true)` when focus enters the guide,
   `onFocusChange(false)` when it leaves or the guide closes:

```tsx
<MuseAIProvider onFocusChange={(focused) => { controls.enabled = !focused; }} …>
```

Use the second mechanism if your controls listen in the **capture** phase, poll the keyboard
state, or use pointer lock — the first cannot intercept those. A capture-phase listener can
also test `event.target instanceof Element && event.target.closest('.muse-ai')`.

Overlay stacking: `<FloatingAssistant zIndex={…} />` or `--muse-z-index`; embedded mounts take
the stacking of the element you put them in.

## 10. Required assets (run after every content change)

Nothing is required for the essential guide: the museum content travels with your JavaScript.
For the optional advanced search and online assistance:

```bash
# 1. ONNX runtime copy + evidence file for the online gateway
npx tsx scripts/prepare-assets.ts path/to/museum-records.json
# 2. Document embeddings for the advanced search (needs Internet once, to fetch the model)
npx tsx scripts/generate-embeddings.ts path/to/museum-records.json
```

`museum-records.json` is the `HostMuseumRecord[]` array as JSON. If embeddings are missing or
were built for other content, the advanced search reports "unavailable" and the guide keeps
working — it never ranks with stale vectors.

To self-host the model (no request to huggingface.co): serve a folder containing
`Xenova/multilingual-e5-small/{config.json,tokenizer.json,tokenizer_config.json,onnx/model_quantized.onnx}`
and pass `modelBaseUrl="/models/"`. The model (about 135 MB download, 150 MB on the device) is
never fetched without the visitor asking for it and confirming the size.

## 11. Offline infrastructure coordination

The module **never registers a Service Worker**. Offline reload is the museum's responsibility;
the module only verifies and reports it, in one line under the question field:

| Indicator | When |
|---|---|
| « Disponible hors connexion » | a Service Worker controls the page **and** the document, scripts and styles are found in Cache Storage |
| « Guide prêt » | the guide answers on this device, but a reload without network is not guaranteed (no Service Worker, or shell not cached) |
| « Hors connexion — le guide répond » | no network right now, and the page can be reloaded |
| « Hors connexion — gardez cette page ouverte » | no network right now, and a reload would fail |

While the guide works, the same line says what it is really doing (« Recherche en cours… »,
« Recherche par sujet en cours… », « À l’écoute… »).

The museum's Service Worker needs two rules (see `src/demo/sw.ts` for a 30-line Workbox example):

1. **Precache the app shell** (HTML, JS, CSS, and your font files).
2. **Cache lazily loaded chunks on first use** (cache-first on the hashed assets folder), so
   the advanced-search worker chunk is available offline after the visitor activates it.

Do not precache `muse-ai/ort/`, `muse-ai/embeddings/` or the model: the module stores them in
its own caches when the visitor activates the advanced search, and deletes them on request.
Never cache `/api/`.

Everything the module stores is namespaced by `storageNamespace` (default `muse-ai`):

| Storage | Name | Content |
|---|---|---|
| IndexedDB | `<namespace>-db` | preferences, consent choices, the conversation (if kept) |
| Cache Storage | `<namespace>-model` | the optional embedding model files |
| Cache Storage | `<namespace>-semantic` | ONNX runtime and document embeddings |
| localStorage, cookies | none | — |

« Effacer toutes les données locales » deletes exactly these and nothing of the museum's.
Embeddings carry the fingerprint of the knowledge they were built from (`knowledge.version`):
after a content update the old ones are ignored, never used with the new content. Asset
locations are props: `assetBasePath` (embeddings, runtime) and `modelBaseUrl` (model).

Content-Security-Policy, if the museum uses one: `script-src 'self' 'wasm-unsafe-eval' blob:`,
`worker-src 'self' blob:`, and `connect-src` must allow `https://huggingface.co https://*.hf.co`
unless the model is self-hosted (see `vercel.json`).

## 12. Optional online assistance (Vercel)

1. Copy `api/ai/` and run `prepare-assets.ts` with the real data (it writes `api/_data/knowledge.json`).
2. In the Vercel project settings (never in client code):
   `CLOUD_AI_ENABLED=true`, `GEMINI_API_KEY=…`, optionally `GEMINI_MODEL` (default
   `gemini-3.5-flash-lite`), `AI_MAX_OUTPUT_TOKENS`, `AI_TIMEOUT_MS`.
3. Nothing else: the interface offers online assistance only when `GET /api/ai/health` reports
   it is configured, and uses it only after the visitor ticks the consent box.

The browser sends `{ question, language, detailLevel, achievementIds }`. The function looks up
the entry texts server-side, so it cannot be used as an open proxy. Rate limiting is per warm
instance: add Vercel's firewall rate limit for a public deployment. The default model name was
taken from Google's model list on 4 December 2026 and has **not** been exercised with a real
key in this project.

## 13. What the visitor sees, and where the technical part went

Main interface, and nothing else: the Guide MUSE name and mark, the availability line, the
language control, a settings button (and a close button in the floating dialog), the two
welcome sentences, three start actions, the conversation, the question field, the microphone
(only in browsers with speech recognition), send (which becomes « Arrêter » while an answer is
being prepared).

- « Découvrir le musée » lists the official domains present in **your** data
  (`domain` / `domainMap`), then the achievements of the chosen one. Without domains it asks
  for an overview straight away.
- « Comprendre un exploit » explains the current achievement, or offers a choice.
- « Guider ma visite » offers **your** exhibitions as interests (up to eight, those that hold
  achievements), then recommends from the chosen one with a link to it.

An answer shows: the achievement with its year, domain and status; a short direct reply; a
few short paragraphs; « Voir aussi » and « Sources » folded; and at most four actions —
« Voir cet exploit » (with `onNavigate`), « Expliquer simplement », « En savoir plus »,
« Écouter » (in browsers with speech synthesis). Only the latest answer carries them. In lists
and timelines each achievement is a card that opens: `simpleDescription`, the first of
`sources`, « Expliquer cet exploit » and « Voir cet exploit ».

Settings, in this order: Langue · Apparence (absent when you pass `theme.scheme`) · Confort de
lecture (text size, reading speed) · Assistance en ligne (what stays on the device; the consent
box for online assistance, present only when `cloudEndpoint` is not `null`; the consent box
for dictation, present only in browsers with speech recognition) · Contenu hors connexion
(keep the conversation on the device, erase local data) · Nouvelle conversation ·
**Informations techniques**.

« Informations techniques » is folded and computes nothing until opened. It holds the
partner-challenge label, the engine mode (automatic by default), the level of detail, the
advanced-search model with its size and a confirmation before any download, the routing
decision of the last five answers (engine, reason, time, local or external processing) and
the session's measurements, each tagged measured, declared or unavailable.

## 14. Using the state from your own components (optional)

```tsx
const { ask, retry, cancel, messages, activity, metrics, clearConversation, setFloatingOpen } = useMuseAI();
```

- `ask(question, { achievementId, detailLevel })` asks about one precise entry — useful for a
  « Demander au guide » button on an achievement page, together with `setFloatingOpen(true)`.
  `ask(question, { domain })` lists a domain and `ask(question, { exhibitionId })` recommends
  from an exhibition: the same requests the guided steps make.
- Each assistant message carries `content` (plain text), `blocks` (structured answer),
  `outcome`, `cited`, `sources`, `navigation`, `suggestions` and the routing `decision`.
- `activity` is what the guide is really doing: `idle`, `listening`, `searching`, `semantic`,
  `cloud`, `speaking`, `offline` or `error`.
- Also available: `language` / `setLanguage`, `scheme` / `setScheme` / `schemeControlledByHost`,
  `mode` / `setMode`, `isOnline`, `offlineReadiness`, `semanticPack`, `privacy` /
  `updatePrivacy`, `clearLocalData`, `navigate`, `canNavigate`, `isFloatingOpen`, `context`.
  The full list is the `MuseAIContextValue` type.
- Engine identifiers (`eco`, `smart`, `cloud`) are unchanged in the API; only the visitor-facing
  labels changed (see DESIGN-SYSTEM.md).

## 15. Testing

In this repository:

```bash
npm run check                         # types, lint, 226 unit and integration tests
npm run build && npm run build:host   # demo bench + minimal separate host
npx playwright install chromium
npm run test:e2e                      # 26 browser tests on both builds
npm run benchmark                     # answer quality on 215 questions
```

After integrating into the museum:

- [ ] The museum builds; the guide opens and greets in French.
- [ ] The three start actions work on the real museum: « Découvrir le musée » shows your
      domains and their achievements, « Guider ma visite » your exhibitions, and « Comprendre
      un exploit » both with an achievement open (it explains that one) and without (it offers
      a choice).
- [ ] In a 3D scene: type in the guide — the visitor does not move; `onFocusChange` suspends
      and restores your controls; the overlay sits above the canvas.
- [ ] The main interface shows no engine, model or measurement.
- [ ] Ask about a real entry, a year, a range of years, a theme; follow up with « Et son
      impact ? »; ask something unrelated (must be declined).
- [ ] Domain chips show the right official domain and colour for real entries; an entry
      without domain is shown neutrally.
- [ ] An imagined scenario shows dashed lines, a hollow point, hatching and « Scénario imaginé
      pour … ».
- [ ] « Voir cet exploit » reaches your router or your 3D scene with the expected target.
- [ ] Open an achievement in the museum: « Vous regardez : » shows it; open another during a
      conversation: the conversation stays and one question about the new one is offered.
- [ ] Switch the museum theme: the guide follows; the settings show no « Apparence ».
- [ ] Switch to Arabic (museum language, or the guide's language control): the guide is right-to-left,
      the rest of the museum unchanged.
- [ ] DevTools → Network → Offline → reload → ask a new question.
- [ ] The museum's own styles are unchanged with the guide mounted, and the guide's are not
      distorted by the museum's.
- [ ] Settings → « Informations techniques » → « Guide hors connexion uniquement »: the
      recent answers listed there show ECO alone.
- [ ] If the advanced search is offered: embeddings regenerated; activate, ask a paraphrase,
      repeat offline.
- [ ] Re-run `npm run benchmark` with questions written for the real content.
