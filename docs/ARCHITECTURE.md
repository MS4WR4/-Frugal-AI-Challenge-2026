# Architecture

```
            ┌──────────────────────── MuseAIProvider (one per app) ───────────────────────┐
 host data ─┤ MuseumAdapter → knowledge ─┬─ weighted BM25 index ─ Eco Engine ┐             │
 host ctx  ─┤   (names, sentences, rarity) └─ category lexicon · concepts   │             │
            │ question → understand → expand → retrieve → rerank → passages ┤             │
            │            → context → evidence → compose → validate ─────────┤             │
            │                                                               ▼             │
            │                                              Adaptive Router ── answer ─────┼─► MuseAssistant
            │   Smart Engine (optional)  ◄── escalate if words are not conclusive         │   (embedded or
            │     Web Worker · ONNX/WASM · E5-small q8 · precomputed doc vectors          │    floating)
            │   Cloud Engine (optional)  ◄── only to rephrase evidence, with consent      │
            │     POST /api/ai/generate → Vercel function → Gemini                        │
            │ IndexedDB (preferences, conversation) · Cache Storage (model, embeddings)   │
            └──────────────────────────────────────────────────────────────────────────────┘
```

| Folder (`src/modules/muse-ai/`) | Role |
|---|---|
| `adapters/` | MuseumAdapter: host records → internal knowledge, language fallback, URL safety, official domain from metadata only, 3D location passthrough |
| `core/nlp/` | normalization and light stemming (Latin + Arabic), language detection, query analysis (intent, ranges, references), concept dictionary, Hassaniya bridge |
| `core/retrieval/` | field-weighted MiniSearch index with rerank, evidence bands, cosine ranking |
| `core/context/` | conversation state: ids of the current and previous focus, cited and shown entries |
| `core/engines/eco/` | pipeline, sentence passages, structured answer blocks, templates, configuration (no generation) |
| `core/engines/smart/` | semantic client, model configuration |
| `core/engines/cloud/` | gateway client, response validation |
| `core/router/` | Adaptive Intelligence Router and reason codes |
| `workers/` | embedding worker (Transformers.js) |
| `offline/` | connectivity probe, offline-readiness verification |
| `storage/` | namespaced IndexedDB key-value store |
| `voice/` | Web Speech API wrappers |
| `i18n/` | interface strings (fr, en, ar, provisional mey) |
| `monitoring/` | session measurements |
| `components/`, `hooks/`, `providers/`, `styles/` | the single guide interface: Guide mark, welcome and guided choices, structured answers with domain-aware references, composer, settings, technical panel; charter tokens inherited from the host |

## Routing rules

1. **Eco always runs first** (under 1 ms median). Structured questions (year, range, theme,
   recommendation, comparison, greeting) and strong matches end here. In **Eco mode nothing else
   ever runs**: the router removes any semantic ranking from the request.
2. **Smart** runs only if a topic was asked, keywords were not conclusive, the pack is
   installed, and the device does not report ≤ 2 GB of memory (unless the visitor chose Smart).
3. **Cloud** runs only if there is museum evidence to rephrase, the visitor consented, the
   gateway is configured and the network probe succeeded; in automatic mode, only for
   comparisons and in-depth explanations.
4. Any failure falls back to the previous engine; "nothing found" is said explicitly.

The reason for each decision is stored with the answer and shown under « Informations
techniques ». Visitors see plain names (« Guide hors connexion », « Recherche intelligente »,
« Assistance enrichie en ligne »); the identifiers `eco`, `smart`, `cloud` are unchanged in the API.

## Responsible answers

- Eco and Smart never generate text: answers are assembled from sentences of the museum's own
  fields, as structured blocks (record, list, timeline, comparison, note).
- Every answer carries an outcome: supported, partial, clarification, insufficient or
  out-of-scope. The last two show no source and no navigation.
- The Smart ranking counts only when it stands out or agrees with the lexical ranking; it can
  never turn a declined question into an answer by itself.
- Every cited entry carries its status; imagined scenarios are labelled in the text, on the
  reference (« Scénario imaginé pour … »), by a dashed edge, a hollow point and hatching, and
  by the museum's 2026 reference inside timelines. After a cloud answer the label
  is re-added by the module, not left to the model.
- Sources shown are the sources of the cited entries; only `http(s)` links are rendered.
- Answers are rendered as plain text nodes: no HTML or Markdown from any engine is interpreted.
- Navigation buttons only carry routes found in the current knowledge base.

The eleven stages of the Eco pipeline and their measured contribution are described in
[ECO-ENGINE-UPGRADE.md](ECO-ENGINE-UPGRADE.md); the interface and the museum charter in
[DESIGN-SYSTEM.md](DESIGN-SYSTEM.md); the host contract in [INTEGRATION.md](INTEGRATION.md).
