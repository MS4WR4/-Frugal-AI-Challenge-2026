# MUSE — design system

MUSE follows the official graphic charter of the **Musée de l'Humanité** (Open Space: light
stone, ink, professional domain accents). The charter supersedes every earlier look of the
assistant. This page records how the charter is applied in `src/modules/muse-ai/styles/muse-ai.css`
and why, and what was verified on 4 December 2026.

The guide is one reusable React component in the museum's **Guide** family. It is not a
landing page, not a dashboard and not a separate AI product.

## 1. What was removed

| Removed | Replaced by |
|---|---|
| Dark "Living Archive" theme, cyan / violet / emerald palette | the charter's stone and ink, light by default, dark from the host |
| Animated glowing orb (gradients, halo, satellites, breathing loop) | the Guide mark: an ink square, 8 px radius, with the letter M in the background colour |
| Radial background glow, focus glow, engine-coloured ripple | flat surfaces, 1 px lines, 2 px ink focus ring |
| Serif display face | Inter 400 / 500 / 600 |
| Engine badges and status chips in the header (Eco / semantic / Gemini, network, mode) | one short line about offline availability; engine names only under Settings → « Informations techniques » |
| Measurements view with coloured bar and figures in the header | a plain table inside « Informations techniques », folded at the end of the settings |
| Inset shadows used as borders, hover glows | real borders; hover changes the border to ink |
| Time rail in the header | the museum's 2026 reference drawn inside timelines, where it means something |
| `components/Orb.tsx`, `components/MetricsPanel.tsx` | `GuideMark.tsx`, `TechnicalPanel.tsx` |
| Four start tiles (first charter version), then three plain question chips (simplified version) | one panel with three large actions, each opening a short guided step |
| Full-width language select in the header (first charter version) | a compact language control in the header (code + native list of full names); the same choice in Settings |
| One-tap list rows that could only ask about an entry | achievement cards that open: description, source, « Expliquer cet exploit », « Voir cet exploit » |
| « Informations techniques » under every answer; « Copier la réponse »; « Découvrir une autre invention » as a button; four questions in the context strip | Settings → « Informations techniques » for the routing decisions; at most four actions under the latest answer; one question in the context line |

No dependency was removed because none had been added for the earlier look (it was CSS and
inline SVG). No dependency was added either: no icon library (Lucide was not installed; the
module keeps its own small set of inline SVG icons), no animation or component library.

## 2. Colour tokens

The module **inherits** the museum's variables and only falls back to the charter's values:

| Token read from the host | Light fallback | Dark fallback | Used for |
|---|---|---|---|
| `--museum-bg` | `#F7F6F2` | `#141413` | background of the guide |
| `--museum-ink` | `#1B1B1A` | `#F1F0EA` | text, icons, Guide mark, primary button, focus ring |
| `--museum-muted` | `#55554F` | `#B5B4AC` | secondary text, borders of controls |
| `--museum-panel` | `#FFFFFF` | `#1E1E1C` | fields, buttons, the visitor's message, reference headers |
| `--museum-line` | `#D9D8D2` | `#3A3A37` | separators |
| `--museum-future-hatch` | `rgba(0,0,0,.06)` | `rgba(255,255,255,.07)` | hatching of imagined scenarios |
| `--museum-time-bd` / `-bg` / `-text` | `#C81E1E` / `rgba(200,30,30,.06)` / `#9B1515` | `#F26B6B` / `rgba(242,107,107,.10)` / `#FFB4B4` | the 2026 temporal reference, **nothing else** |
| `--challenge-bg` / `-bd` / `-muted` | `#FFF3E0` / `#B45309` / `#7A3A05` | `#3A2A14` / `#F0A04B` / `#FFD7A6` | the label « Défi partenaire · IA frugale » in the technical panel, **nothing else** |

Internally these become `--muse-bg`, `--muse-ink`, `--muse-muted`, `--muse-panel`, `--muse-line`,
`--muse-hatch`, `--muse-time-*`, `--muse-challenge-*`. The module never writes to `:root`.

There is **no assistant accent colour**. Actions are ink. Errors are ink with a 2 px ink border
and explicit wording, because the red is reserved for the temporal reference. MUSE has not
been given a challenge ID: that needs the museum developer's confirmation.

### Domains

Exactly the five official palettes, used only on content that belongs to the domain:

| Domain | id | Accent (`--*-bd`) | Light `--*-bg` | Dark `--*-bg` |
|---|---|---|---|---|
| Technologies | `technologies` (`--tech-*`) | `#2F5D8C` | `#E8F0F7` | `#152432` |
| Santé | `sante` | `#B84A5E` | `#F8E8EB` | `#2A151A` |
| Énergie | `energie` | `#C47A12` | `#F8EED9` | `#2A2110` |
| Transport | `transport` | `#1F7A6B` | `#E4F3EF` | `#123028` |
| Société | `societe` | `#6B5A3E` | `#F1EBE0` | `#241F16` |

Rules applied:

- The domain comes from **metadata only** — the record's `domain`, or the host's `domainMap`.
  It is never guessed from text. An unknown domain is drawn in neutral ink-muted with the
  museum's own category name.
- The accent is used for the reference's 3 px edge, its point and the border of the domain
  chip; the light/dark background for the chip. **Text is always ink**, never the accent, so
  contrast does not depend on the accent.
- The domain name is always written; colour only repeats it.

## 3. Historical and imagined

Never by colour alone:

| | Verified historical achievement | Imagined future scenario |
|---|---|---|
| Edge of the reference, timeline line | solid | dashed |
| Point | filled | hollow |
| Surface | plain | subtle hatching (`--museum-future-hatch`) |
| Words | « Exploit historique » | « Scénario imaginé pour 2040 », and a note « Futur imaginé » |
| Timeline | | separated from history by « Repère du musée : 2026 » in the temporal red |

The status is the one supplied by the knowledge base; entries dated after the museum's
reference year are always treated as imagined. After an online answer, the labels are re-added
by the module, not left to the model.

## 4. Typography

Inter 400, 500 and 600, then system fonts: `var(--museum-font, 'Inter', system-ui, …, 'Noto Sans Arabic', …)`.
The module ships **no font file** and makes no font request: it uses the museum's Inter. The
demo bench bundles Inter Variable (latin subset, 48 kB, SIL OFL 1.1, `src/demo/fonts/`) locally.
Arabic falls to the device's Arabic face.

| Role | Size | Weight |
|---|---|---|
| Conversation text, fields, buttons | 16 px (1 rem) | 400 / 500 |
| First sentence of an answer | 17 px | 400 |
| Welcome title | 22 px | 600 |
| Achievement title in an answer | 18 px | 600 |
| Labels, status, technical details | 14 px | 400–600 |

Line height 1.55, lines capped at about 40 rem. Three text sizes in the settings (16 / 18 / 21 px).
No all-caps labels, no letter-spacing tricks.

## 5. Shape, lines, elevation

- **14 px**: the guide’s panel, the three-action panel, the visitor’s message.
- **8 px**: Guide elements — the mark, the launcher, action icons, domain buttons, reference headers, notes, the context line.
- **Pill**: buttons, the question field, selects, contextual questions and answer actions.
- Separators 1 px `--museum-line`; controls 1 px `--museum-muted`; structural elements
  (reference edge, timeline, notes, consent boxes) 2–3 px.
- One shadow, `0 4px 18px rgba(0,0,0,.12)`, on the floating launcher and dialog only. Embedded
  panels use borders and space. No glow, no gradient: the only repeating pattern is the hatch.

## 6. Motion and micro-interactions

Every movement answers an action of the visitor and lasts 80–160 ms; nothing loops at rest and
no delay is added to answers.

| Interaction | Feedback |
|---|---|
| Opening / closing the floating guide | fades and moves 8 px in 160 ms / out in 140 ms; focus goes in, then back to the launcher |
| Opening a guided step, opening an achievement card | content appears in 160 ms (opacity, 4 px); the chevron turns |
| Pressing any button | scales to 0.97 for 80 ms; hover changes border or background, never a glow |
| The three start actions | row background on hover, arrow moves 2 px |
| Searching (advanced search, online assistance) | three dots pulse **only while the search really runs** |
| « Voir cet exploit » | one line, « Ouverture dans le musée : … », for 6 seconds |
| Dictation | the microphone button turns ink, the field shows « À l’écoute… » |

With `prefers-reduced-motion` nothing moves or fades (the closing delay is skipped too); the
interface is complete without any of it.

## 7. Light and dark

- In the museum: the host switches its tokens and passes `theme={{ scheme }}`; the guide
  follows and offers no theme setting of its own.
- Alone: « Apparence » in the settings — same as the device (default), light, dark — stored
  with the other preferences.

## 8. Variants

| Variant | Use | Size |
|---|---|---|
| `<MuseAssistant variant="embedded" />` | pages, exhibition panels, achievement popouts, guide spaces | fills its container; min-height 24 rem; below 26 rem references and comparisons stack |
| `<FloatingAssistant />` | launcher on museum pages | launcher 48 px high; dialog 26 × 42 rem, full-screen under 30 rem |

One component, one state: the floating dialog contains the same `MuseAssistant`. The host
chooses the overlay's corner (`position`), stacking order (`zIndex` or `--muse-z-index`) and,
if needed, the element it is rendered into (`portalTarget`).

## 9. Audit, direction and beginner-first decisions

### What the audit of the previous interface found

| Element | Verdict | Why |
|---|---|---|
| Engines, router, retrieval, voice, storage, provider | **Keep** | working and measured; untouched apart from two guided requests |
| Charter tokens, typography, references, timeline, comparison | **Keep** | already to the charter, verified on computed values |
| Welcome with three question chips | **Redesign** | three sentences to read and compare; no way to choose a domain or an interest |
| Language under Settings only | **Fix** | a visitor who cannot read French had to find the settings first |
| List rows | **Redesign** | a row could only launch a full answer; no short description, source or link to the museum |
| « Voir cet exploit » | **Fix** | nothing told the visitor the museum had been asked to move |
| Floating dialog | **Fix** | appeared smoothly but vanished abruptly |
| Typing in the guide inside a 3D scene | **Fix** | keystrokes could reach the host's movement keys |
| « Recherche intelligente », « Assistance enrichie en ligne » | **Simplify** | renamed « Recherche avancée », « Assistance en ligne » |
| Settings, « Informations techniques » | **Keep** | one row added (scripts and styles loaded) |
| Nonfunctional controls | none found | every visible control was exercised by the browser tests |

### Three directions considered, one built

- **A — Editorial museum guide**: type-led, generous margins, almost no chrome. Kept from it:
  the hierarchy by type alone, references instead of cards, ink on stone.
- **B — Minimal conversational assistant**: a field and answers. Kept from it: the composer as
  the one constant element, direct answer first, at most four follow-up actions.
- **C — Interactive cultural kiosk**: large recognisable actions and guided choices. Kept from
  it: three large start actions, domain buttons in the official palettes, choices instead of
  typing.

Typography carries the identity, within the charter's single family (Inter 400 / 500 / 600):
the greeting is one display line (28–38 px, tight tracking) sized to the panel; an answer opens
with its **year set as a numeral** (28 px) above the title, the museum's timeline in type; the
direct reply is a standfirst at 18 px; labels stay small and muted. The three start actions
carry the Guide sign — ink square, stone glyph, 8 px — the same identity as the mark.

### The composition

The guide is laid out as a museum kiosk, not as a chat window:

| Part | Composition |
|---|---|
| Frame | a slim bar on top (mark, name, language, settings, close); **one status plate at the bottom**, under the question field, for offline availability and real activity |
| Welcome | an **ink plate** (the Guide identity: ink surface, background-coloured text, 14 px) with the greeting; under it three action panels — rows on a phone, three tiles from 38 rem |
| Guided step | a white sheet with its question, real options and a way back; the achievement step searches the full local catalogue by title, description or year |
| Visitor | their words in an **ink pill**, right-aligned |
| Answer | one **exhibit label** per answer: a white panel whose header band is the achievement (year numeral, title, domain, status) tinted with the domain's official background; body; folded « Voir aussi » and « Sources »; the ways forward as its footer |
| Achievement in a list | an inset stone label with its **domain on the edge** (3 px, solid — dashed when imagined) that opens |
| Composer | three controls on one line in reading order: speak, write (pill field), send |
| Settings | each subject on its own plate; « Informations techniques » folded on the last one |
| Launcher | the Guide sign with an invitation: « Guide MUSE » / « Posez une question » (ink, 8 px, the single shadow) |

Before and after: `docs/screenshots/before-after/`.

Built: **the museum label that answers back** — B's conversation as the frame, C's three
actions and guided steps as the way in, A's typography and restraint everywhere. One interface,
not three.

### The visit in four steps

1. **Open Guide MUSE.** « Bonjour ! » — « Je suis MUSE, votre guide du musée. Que
   souhaitez-vous découvrir aujourd’hui ? »
2. **Ask, or choose one of three actions** (one panel, three rows of at least 64 px):
   - **Découvrir le musée** → « Quel domaine souhaitez-vous découvrir ? »: only the official
     domains the loaded knowledge really contains, in their own colours, with their number of
     achievements, plus « Tout le musée ». Without domain metadata the step is skipped.
   - **Comprendre un exploit** → explains the achievement the museum says the visitor is
     looking at; otherwise offers five real achievements, a local search across all records,
     and an explicit control to browse the complete catalogue.
   - **Guider ma visite** → « Qu’est-ce qui vous intéresse ? »: the museum's own exhibitions
     as interests, « Je ne sais pas encore », or free text in the field. The answer states the
     interest it follows, describes each suggestion in a sentence and offers the exhibition.
3. **Receive a clear answer**: reference (year, title, domain, status), one or two direct
   sentences, short labelled paragraphs, « Voir aussi » and « Sources » folded. Under the
   latest answer, at most four actions: « Voir cet exploit », « Expliquer simplement »,
   « En savoir plus », « Écouter ».
4. **Continue**: every achievement in a list or timeline is a card that opens — the museum's
   short description, its first source, « Expliquer cet exploit », « Voir cet exploit ». A direct
   « Nouvelle conversation » action returns to the guided welcome after an answer.

With an achievement in view, its questions come first: « Expliquez-moi cet exploit. »,
« Pourquoi cet exploit est-il important ? », « Quels exploits sont liés à celui-ci ? »,
« Que puis-je découvrir dans ce domaine ? ».

Every option shown comes from the loaded museum data, and every choice ends in a request to
the engine: there is no canned reply in the interface. No registration, configuration or model
choice is ever required; the header holds the language (a code, with the full names in the
list) and a discreet settings button, and no technical word appears outside Settings →
« Informations techniques ».

### Component states

| Component | States |
|---|---|
| Start action | rest · hover (stone background, arrow moves) · focus (2 px ink ring inside the panel) · pressed |
| Domain button | domain border and tint, ink text · hover (ink border) · focus · pressed |
| Chip, button | rest · hover (ink border) · focus · pressed (0.97) · disabled while an answer is prepared |
| Achievement card | closed (reference + chevron) · open (description, source, actions) · historical (solid, filled point) · imagined (hollow point, written status) |
| Question field | rest · focus (ring on the pill) · listening · answer in preparation (send becomes « Arrêter ») |
| Offline line | verified ● · not verified ○ · no network · working (activity text) |

Vocabulary shown to visitors (internal identifiers are unchanged):

| Technical concept | Visitor-facing label |
|---|---|
| ECO Engine | Guide hors connexion |
| SMART Engine | Recherche avancée |
| Cloud Engine | Assistance en ligne |
| Semantic retrieval | Recherche par sujet |
| Knowledge pack | Contenu hors connexion |
| Model installation | Activer la recherche avancée |
| Inference | Recherche en cours |
| Cloud fallback | Assistance locale |
| Frugality Monitor | Informations techniques |
| Clear history | Nouvelle conversation |

The technical names (« Moteur ECO », « Moteur SMART », « Moteur Cloud — Gemini ») appear only
inside Settings → « Informations techniques »: with the last five answers and in the session
table. The consent text for online assistance names Gemini, because consent has to say where
the question goes.

Offline indicator — one line under the question field, each wording shown only when true:

| Situation | Indicator |
|---|---|
| Service Worker and cached shell verified | ● « Disponible hors connexion » |
| Answers on this device, reload without network not verified | ○ « Guide prêt » |
| Checking | ○ « Préparation… » |
| Network lost, reload verified | ● « Hors connexion — le guide répond » |
| Network lost, reload not verified | ○ « Hors connexion — gardez cette page ouverte » |

The filled or hollow point repeats what the words say; it is never the only signal. While the
guide is working, the line shows the real activity instead. Longer sentences (« Vous pouvez
continuer à découvrir le musée sans Internet. », « Votre guide est disponible hors connexion. »,
« Certaines fonctionnalités nécessitent une connexion. ») are in the settings.

## 10. Accessibility decisions

- Text is ink on stone or panel in both schemes; accents are never text.
- Meaning never rests on colour: domain names, statuses and offline state are written; lines
  and points differ in shape.
- Controls are at least 40 px in their smaller dimension; the send button and icon buttons 44 px.
- Focus: 2 px ink outline, 2 px offset, on every control; the question field shows it on its pill.
- Structure: answers use headings, lists (`ul` / `ol`) and definition lists; the conversation
  is a live log; activity is a status; errors are alerts; consent steps are alert dialogs.
- The floating dialog is modal: focus moves in, is kept in, Escape closes, focus returns.
- Arabic and Hassaniya: `dir="rtl"` on the module only; directional icons mirrored; years kept
  left-to-right; question field `dir="auto"` for mixed text.
- `prefers-reduced-motion`, `prefers-contrast: more` and forced colours are handled.
- Languages are named in their own language (Français, English, العربية, الحسانية); no flags.

## 11. Verification (4 December 2026)

26 browser tests on the production builds, Chrome 158 headless on Linux; 226 unit and
integration tests.

| Check | Result |
|---|---|
| Main interface: exactly language, settings, three actions, microphone, send; one availability line; no engine, model or measurement word, before and after an answer | pass |
| The three actions and their guided steps answer from the knowledge base: engine tests in French, English, Arabic and Hassaniya; browser tests in French and English, with and without context, and with the network cut | pass |
| Typing in the guide inside a host with a key listener on `window`: no key reaches the host, the host is told when the guide takes and leaves the keyboard | pass |
| axe-core, WCAG 2.0 / 2.1 / 2.2 A and AA: welcome light and dark, conversation light and dark, timeline, English conversation with comparison and clarification, error, Arabic, settings, technical panel, domain step, floating dialog, mobile at 320 / 360 / 390 px, separate host dark and light | 0 violations in 17 checks |
| Computed colours equal the charter values (background, ink, domain border and background, temporal red, challenge amber, launcher shadow, radii) | pass |
| No gradient, shadow, text-shadow, backdrop filter or running animation in the resting interface | 0 elements |
| The temporal red appears only on the 2026 reference | pass |
| Imagined entries: dashed edge, hollow points, hatching, written status | pass |
| Widths 320, 360, 390, 768, 1024, 1440 px: no horizontal scroll, nothing clipped, controls ≥ 40 px, conversation text ≥ 16 px | pass |
| Reduced motion: running animations or transitions | 0 |
| Separate host with its own fonts, uppercase buttons, paragraph margins, `content-box` sizing and custom theme tokens: tokens inherited, theme followed, no style leaking in or out, no class outside `.muse-ai`, nothing written on `<html>` / `<body>`, no Service Worker registered | pass |
| Inter loaded from the same origin, also after an offline reload; zero external requests | pass |

Screenshots: `docs/screenshots/` — `welcome-light`, `welcome-dark`, `discover-domains`,
`achievement-card`, `understand-choose`, `visit-interests`, `visit-advice`, `context`,
`conversation`, `conversation-dark`, `imagined-reference`, `timeline-reference`, `comparison`,
`offline`, `floating`, `arabic-welcome`, `arabic-rtl`, `hassaniya`, `settings`, `technical`,
`error`, `searching-by-topic`, `advanced-search-on`, `advanced-search-offline`, `host-dark`,
`host-popout`, and `welcome-*`, `conversation-*`, `floating-*` at each width. The interface
before this redesign is kept in `docs/screenshots/baseline/` for comparison.

## 12. Cost

Production build of the demo bench, bytes (same machine, same build settings):

| | Dark "Living Archive" | First charter version | Simplified (before) | Interactive redesign (now) |
|---|---|---|---|---|
| App JS | 536,801 | 549,587 | 549,226 | 561,340 |
| App JS, gzip | 172,157 | 175,372 | 174,987 | 178,200 |
| CSS | 26,633 | 25,244 | 24,384 | 34,961 |
| CSS, gzip | 6,172 | 5,732 | 5,589 | 7,318 |
| Module alone, minified / gzip | 151,863 / 49,713 | 164,098 / 52,653 | 163,485 / 52,880 | 175,396 / 55,982 |
| Inter font — demo bench only | — | 48,256 | 48,256 | 48,256 |
| Essential precache of the demo bench | 552.5 KiB | 609.8 KiB | 608.7 KiB | 630.8 KiB |
| Dependencies added or removed | | 0 | 0 | 0 |

The redesign costs 4.9 kB of download (gzip: +3.2 kB of JavaScript, +1.7 kB of CSS): the
guided steps, the achievement card, the language control and their texts in three languages.
No library, font, image or animation runtime was added. Answer time of the essential guide is
unchanged (median 0.8 ms in Node; 1–16 ms observed in the browser).

## 13. Not verified

- The guide inside the real Musée de l'Humanité application, with its real tokens, fonts and
  2D/3D navigation. The separate host is a stand-in, not the museum.
- Real phones, iOS Safari, Firefox, the on-screen keyboard on real devices.
- A real screen reader (roles and names are checked by axe and tests, not by listening).
- The domain mapping of the real content: the demo maps ten sample categories and leaves
  "science", "space" and "environment" neutral on purpose.
- Online assistance against a real Gemini key.
