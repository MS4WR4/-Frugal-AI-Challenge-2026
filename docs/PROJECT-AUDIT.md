# MUSE AI — Project audit (3–4 December 2026)

Scope of this audit: the repository as found (no Git commit yet, ~7,200 lines in the module, a
mini-museum "host" app, 26 unit/integration tests, one Playwright spec). Everything below was
checked by reading the code and by running it; nothing is assumed.

## 1. Baseline (before any change)

| Check | Result |
|---|---|
| `tsc -b` | passed |
| `vitest run` | 26 tests passed |
| `eslint .` | clean |
| `vite build` | passed — `dist/` = 28 MB, of which 26.9 MB was an unused WASM file |
| Precomputed embeddings | genuine: re-embedding entry 0 with the same model gives cosine 0.9998 against the stored vector |

## 2. Findings and decisions

Legend: **KEEP** · **FIX** · **SIMPLIFY** · **REMOVE** · **IMPLEMENT** · **VERIFY**

| Component | Decision | Why |
|---|---|---|
| `src/host/` (home, exhibitions, timeline and detail pages, navbar, router) | **REMOVE** | It was a second museum application. The brief forbids building the museum; the demo must only mount the module. Replaced by one test-bench page (`src/demo/`). |
| Sample dataset (38 entries, 4 languages, sources) | **KEEP / FIX** | Credible and sourced. Fixed: three misleading ids (`open-telemetry` → `webassembly`, …), a vague Solar Impulse source, and an invented "Comité curatorial" institution cited for imagined scenarios (now labelled as demo content). Quiz, duration and difficulty fields removed with the features that used them. |
| Quiz data, "learning progress" table, tour/compare/discover UI strings | **REMOVE** | Unrelated quizzes and features outside the challenge scope; mostly dead strings. |
| `AssistantPage` + `ChatWorkspace` + `FloatingAssistant` + `FrugalityDashboard` + `KnowledgePackManager` + `PrivacyCenter` + `AccessibilityBar` + `IntelligenceOrb` | **SIMPLIFY** | Two parallel interfaces and three dashboard-like panels. Replaced by ONE `MuseAssistant` (conversation, compact settings, compact measurements) reused by `FloatingAssistant`. |
| Tailwind CSS in the module | **REMOVE** | Tailwind's global reset would restyle the host museum, and the host would have to adopt Tailwind. Replaced by one scoped stylesheet (`.muse-ai`, `muse-*` classes, CSS variables as design tokens). |
| Module wrote `dir`, `lang` and `data-*` on `<html>` | **FIX** | Global side effects on the host page. Now set on the module's own root element only. |
| Module registered a Service Worker (`virtual:pwa-register`) | **FIX** | Would compete with the museum's Service Worker and tied the module to one Vite plugin. The module no longer registers anything; the demo host owns its SW. |
| "Offline ready" indicator | **FIX** | It reported ready if *any* cached URL ended with `/`. Now: a SW controls the page AND the document and every script/stylesheet it uses are found in Cache Storage. |
| `clearAllCachedKnowledge()` deleted **every** cache of the origin | **FIX** | Would have wiped the host museum's caches. The module now deletes only its own namespaced caches and database. |
| ONNX Runtime WASM loaded from `cdn.jsdelivr.net` at run time | **FIX** | Transformers.js default. A third-party script dependency, blocked by the project's own CSP, and incompatible with "no external JavaScript". The runtime is now self-hosted (`public/muse-ai/ort/`, copied at build) and cached with the model. The 27 MB "asyncify" build that was emitted but never used is dropped; the plain 14.3 MB build is used. |
| Smart Engine confidence = absolute cosine ≥ 0.72 / 0.80 | **FIX** | Measured: unrelated questions ("what's the weather tomorrow") reach cosine 0.83, as high as correct matches, so off-topic questions were answered with "high confidence". Replaced by top score **and** gap to the second entry, calibrated and then checked on held-out questions (see BENCHMARKS.md). |
| One embedding per entry over a 4-language concatenation | **FIX** | E5-small truncates at 512 tokens, so Arabic/Hassaniya text was mostly cut off. Now one short passage per entry and language (152 rows, 233 kB). |
| Embeddings not tied to the knowledge base | **FIX** | Replacing the museum data would silently rank with stale vectors. The manifest now carries a knowledge fingerprint; a mismatch disables Smart with a clear message. |
| Model id/revision duplicated in three files | **FIX** | Single `modelConfig.ts` shared by the build script and the browser worker. |
| "Semantic pack verified, SHA `verified-e5-small-q8`", size = expected size | **FIX** | Not a verification and not a measurement. The pack state now comes from inspecting Cache Storage; its size is the measured size of the stored responses. |
| Eco Engine | **KEEP / FIX** | Real MiniSearch retrieval (kept). Fixed: hardcoded achievement ids for recommendations, hardcoded follow-up questions about specific sample entries, substring intent matching (`"tour"` inside `"autour"`, `"hi"` inside `"Chinguetti"`), two identical indexes. |
| Intents | **IMPLEMENT** | Added: by year, by category, find exhibition, simplify, follow-up on the previous answer, "this achievement/room" from host context. |
| Evidence assessment | **IMPLEMENT** | Share of the question's content words found in the entry + a score relative to the collection, so thresholds survive a knowledge-base swap (the old absolute thresholds failed on a 2-entry museum). |
| Hassaniya bridge | **KEEP / FIX** | Useful curated glossary. Fixed: substring matching made standard Arabic "ما" ("what") mean "water"; glossary referenced specific sample entries; question words polluted retrieval. Still labelled provisional everywhere. |
| Data contract (`category` limited to 13 values, all four languages mandatory) | **FIX** | A real museum would not fit. Categories are free strings, any language subset is accepted with a fallback chain, exhibitions and routes are host-defined. |
| Hardcoded paths (`/muse-ai/…`, `/api/ai/…`), DB and cache names | **FIX** | Now provider props: `assetBasePath`, `cloudEndpoint`, `modelBaseUrl`, `storageNamespace`. |
| Adaptive router | **KEEP / FIX** | Sound order (Eco → Smart → Cloud). Fixed: reason codes now explain what actually happened; Smart is skipped for structured questions; cloud only rephrases existing evidence; identical queries are not recomputed. |
| Gemini gateway | **KEEP / FIX** | Good design kept (server-side evidence lookup by id, key never exposed). Fixed: it imported the demo host's data (`src/host`), default model `gemini-2.5-flash` has been shut down (16 Oct 2026 per Google's deprecation page), timeout did not abort the upstream call. |
| Dexie, i18next, react-i18next, lucide-react, zod (client), react-router-dom | **REMOVE** | ~300 kB of dependencies for a key-value store, four small dictionaries, 14 icons and one schema. Replaced by ~200 lines of code. Runtime dependencies are now React, MiniSearch and (lazy) Transformers.js. |
| Voice (Web Speech API) | **KEEP / FIX** | Kept. Consent is now asked only when recognition may leave the device; transcript fills the input and is never auto-sent. |
| Frugality metrics | **FIX** | Each value is now tagged measured / declared / not measurable. Removed device "signals" and stage traces that looked like a dashboard. |
| `docs/BENCHMARKS.md`, `FRUGALITY.md`, technical sheet, demo video | **VERIFY → rewritten** | They described the previous application; figures could not be reproduced from the repository. Rewritten from measurements made in this session. `deliverables/muse-ai-demo.mp4` shows the removed mini-museum and is obsolete. |
| Old e2e spec, `record-demo.ts`, `export-tech-sheet-pdf.ts` | **REMOVE** | Targeted the removed UI. |

## 3. What was already good

Local-first design, a real (not simulated) embedding pipeline, a gateway that never trusts the
client with evidence text, an explicit historical/imagined distinction in the data, and a
credible multilingual sample. These were kept and built upon.

## 4. Verification after the work

See README ("Verification") and `docs/BENCHMARKS.md`. Summary: type-check and lint clean,
104 unit/integration tests, 10 browser tests on the production build including real offline
(network blocked + reload) and real in-browser WASM inference, automated accessibility checks
with zero violations on six views.

## Addendum — later upgrades (4 December 2026)

This audit describes the state before two later upgrades. Since then: the Eco Engine was rebuilt
as an eleven-stage pipeline and re-measured against the engine audited here
([ECO-ENGINE-UPGRADE.md](ECO-ENGINE-UPGRADE.md)); the interface was first redesigned in a dark
style, then rebuilt to the official charter of the Musée de l'Humanité, simplified for
first-time visitors and given a wider host contract ([DESIGN-SYSTEM.md](DESIGN-SYSTEM.md),
[INTEGRATION.md](INTEGRATION.md)), and finally reduced to a greeting, three suggested questions
and the conversation, with every technical control under « Informations techniques », and
last given an interactive welcome (three actions with guided steps, achievement cards) and the
3D-ready host contract. The suites now count 226 unit/integration tests and 26
browser tests, with zero axe violations in 17 checks. Current figures are in
[BENCHMARKS.md](BENCHMARKS.md).
