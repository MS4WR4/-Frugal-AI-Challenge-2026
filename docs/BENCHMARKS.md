# Benchmarks and measurements

All figures on this page were produced in this repository on 4 December 2026 and can be
reproduced with the commands shown. Nothing is estimated; where something could not be
measured, it says so.

## 1. Answer quality — Eco and Smart, before and after the Eco 2.0 upgrade

```bash
npm run benchmark                                   # Eco only
MUSE_SMART=1 npm run benchmark                      # + Smart (downloads the model from the Hub)
MUSE_MODEL_PATH=/path/to/models npm run benchmark   # + Smart, model read from disk
MUSE_SRC=/path/to/other/src npm run benchmark       # measure another version of the engine
```

Dataset: `tests/benchmarks/benchmark-dataset.json`, 215 questions on the 38-entry sample
knowledge base, in French (101), English (83), Arabic (20) and Hassaniya (11), over 28 kinds
(factual, paraphrase, misspelling, timeline, comparison, follow-up, out-of-scope…).

| Split | Purpose | Questions | With an expected entry |
|---|---|---|---|
| tuning | thresholds, patterns and vocabulary may be adjusted on these | 92 | 77 |
| **holdout** | written before the new engine existed; reported, not tuned on | 95 | 77 |
| blind | written after the engine was frozen; run once, then kept as a regression check | 28 | 24 |

Results (`benchmarks/results.json`; old engine in `benchmarks/baseline-eco-v1.json`):

| Held-out split | Eco before | **Eco 2.0** | Smart (Eco 2.0 + E5) |
|---|---|---|---|
| Right entry first (77) | 59 | **72** | 76 |
| Right entry in the top 5 (77) | 74 | 76 | 77 |
| Mean reciprocal rank | 0.907 | 0.931 | 0.959 |
| Intent recognised (74) | 62 | 72 | 72 |
| Follow-ups and references resolved (12) | 7 | 12 | 12 |
| Expected fact present in the answer (25) | 13 | 20 | 21 |
| Unrelated questions declined (15) | 14 | **15** | 14 |
| Answers with a number absent from the cited entries | 0 / 63 | 0 / 73 | 0 / 77 |
| Sources not belonging to a cited entry | 0 | 0 | 0 |

| Other splits | Eco before | Eco 2.0 | Smart |
|---|---|---|---|
| Tuning — right entry first (77) | 73 | 75 | 76 |
| Tuning — unrelated declined (15) | 15 | 15 | 15 |
| Blind — right entry first (24) | 18 | 22 | 23 |
| Blind — in the top 5 (24) | 22 | 24 | 24 |
| Blind — follow-ups resolved (4) | 2 | 4 | 4 |
| Blind — unrelated declined (4) | 3 | 2 on the first run, 4 after the fix | 4 |

Honest reading:

- **The blind split found a regression.** On its first and only blind run, Eco 2.0 declined
  2 of 4 unrelated questions where the old engine declined 3. Two evidence rules were then
  fixed; the "4 / 4" above is therefore not a blind figure. First-run file:
  `benchmarks/eco-v2-blind-first-run.json`.
- **The holdout is not perfectly unseen.** The concept dictionary was written after reading the
  *old* engine's held-out failures. No threshold was set on the holdout and the new engine's
  held-out failures were not inspected.
- **Smart is slightly more permissive than Eco**: one held-out unrelated question is answered
  in Smart mode. It was not inspected, by design.
- A "miss" is usually a **declined** answer, not a wrong one.
- 38 entries is a small collection. Quality on the real museum data must be re-measured
  (`npm run benchmark` works on any dataset in the same format).
- Hassaniya 3 / 3 on the holdout means the curated glossary covers those questions; it is not
  evidence of general Hassaniya understanding. No native speaker has reviewed it.

Details, ablation and method: [ECO-ENGINE-UPGRADE.md](ECO-ENGINE-UPGRADE.md).

### Why the Smart threshold is not a cosine cut-off

Measured cosine of the best entry (multilingual-e5-small, q8), on the earlier 98-question set:

| | min | max |
|---|---|---|
| Unrelated questions (34) | 0.738 | 0.828 |
| Answerable questions (64) | 0.796 | 0.943 |

The ranges overlap, so a cut-off alone either answers nonsense or rejects good matches. The
engine requires a high score **and** a clear gap to the second entry (≥ 0.84 and ≥ 0.025).
Similarity values are never shown to visitors as a confidence percentage.

## 2. Latency and memory

| Measure | Before | Now | Where |
|---|---|---|---|
| Eco answer, warm, median / p95 | 0.53 ms / 2.2 ms | 0.76 ms / 3.7 ms | Node 22, Xeon 2.1 GHz, 2 cores, 7.8 GB; 3 runs of 215 questions each |
| Eco stages, median: understand / retrieve + rerank / compose | — | 0.07 / 0.51 / 0.05 ms | same |
| Index build at start-up (cold) | 51–76 ms | 100–113 ms | same |
| Heap held by knowledge index, lexicon and caches | 3.3 MB | 5.0 MB | `node --expose-gc`, after 4 questions |
| Eco answer in the browser | 1–20 ms | 1–16 ms observed | headless Chrome 158, same machine |
| Smart answer, warm | 53–66 ms | 62–87 ms (eight runs) | **in-browser WASM**, single thread |
| Smart cold start (model already cached, offline) | 2.2–2.3 s | 1.9–2.7 s (eight runs) | in-browser WASM |
| Semantic pack install | 9.3–9.8 s | 8.0–9.3 s | from a local server — a real 150 MB download depends entirely on the network |
| Smart, Node runtime: warm median / cold start | 7 ms / 1.5 s | 5 ms / 1.5 s | `npm run benchmark` (not a browser figure) |

The browser figures vary by a few milliseconds from run to run on a shared machine; differences
of that size between "before" and "now" are noise, not an effect of the upgrade. Raw values:
`benchmarks/eco-cost-v1-v2.json`, `benchmarks/browser-measurements.json`.

Not measured: real low-end phones, throttled CPU, real network download time. The suggested
targets (Eco ≤ 300 ms, Smart ≤ 2 s warm) are met on this hardware with a wide margin, but
that is not a low-end result.

## 3. Sizes (production build)

| Component | Bytes | Gzip | Loaded |
|---|---|---|---|
| App JS (React + module + 38-entry sample content in 4 languages) | 561,340 | 178,200 | always |
| CSS (module + demo page) | 34,961 | 7,318 | always |
| Inter Variable, latin subset (demo bench only; the museum provides its own) | 48,256 | — | always, in the demo |
| Service Worker (demo host) | 17,841 | 6,022 | always |
| **Essential precache, total** | **630.8 KiB (10 files)**, 583.7 KiB without the font | ≈ 242 kB transferred, 194 kB without the font | first visit |
| Museum knowledge in memory | 148,157 | — | (part of the JS above) |
| Semantic worker (Transformers.js) | 547,844 | 156,389 | only if the pack is installed |
| ONNX Runtime WASM (self-hosted) | 14,264,838 | 3,685,419 | only if installed |
| Document embeddings (152 × 384 float32) | 233,472 | — | only if installed |
| Model `model_quantized.onnx` + tokenizer | 118,308,185 + 17,082,730 | — | only if installed |
| **Semantic pack on device** | **149.9 MB** (measured in Cache Storage) | | optional, manual |

The essential guide is about 0.6 MB with the demo's font, 0.56 MB without — a ninth of the
5 MB engineering target. History of the app JS (gzip): 160.3 kB at the first delivery, 172.2 kB
after the Eco 2.0 upgrade, 175.4 kB with the museum-charter interface, 175.0 kB after its simplification, 178.1 kB with the interactive guided redesign (`benchmarks/eco-cost-v1-v2.json`). The optional
semantic pack is about 300 times larger: that is the price of neural retrieval, which is why it
is never downloaded automatically and why Eco must stand on its own.

**Lighter model?** No multilingual embedding model with Arabic coverage substantially smaller
than E5-small (q8, 118 MB) was evaluated: the test environment could not reach the model hub,
so only the model already present on the development machine could be run. This remains open.

## 4. Network

| Scenario | Requests leaving the origin |
|---|---|
| Eco, online or offline | 0 (verified in the browser test) |
| Semantic install | model files from `huggingface.co` (or 0 with `modelBaseUrl`, as in the test) |
| Smart answers after install, offline + reload | 0 (verified) |
| Cloud mode, with consent | 1 POST per new question to the museum's own gateway |

## 5. Offline verification (real network blocking)

`tests/e2e/muse-ai.spec.ts`, production build, Chrome 158 headless:

1. Load once, wait for the indicator « Disponible hors connexion ».
2. `context.setOffline(true)` — the browser can send nothing — then **reload**.
3. Ask four questions never asked before (« Découvrir le musée » → « Tout le musée », a
   search, a year, another language).
4. All four are answered; « Informations techniques » counts 4 "answered without network";
   0 requests to any other origin.
5. With the semantic pack installed: offline + reload, two paraphrased questions answered by
   the Smart Engine from the cached model.
6. « Disponible hors connexion » is shown only after the Service Worker and the cached shell
   were verified; once offline it reads « Hors connexion — le guide répond ». The locally
   bundled font also survives the offline reload.

Not verified: offline **voice** (browser speech recognition generally needs the network; the
interface says so and falls back to typing), iOS Safari, Firefox.

## 6. Gemini

Not measured: no API key was available. The gateway is covered by unit tests with a simulated
model, and the browser test verifies consent gating and fallback with a simulated gateway
failure. A real Eco/Smart/Gemini latency and quality comparison remains to be done.

## 7. Accessibility and layout checks

axe-core (WCAG 2.0/2.1/2.2 A and AA rules), 17 checks — welcome and conversation in light and
dark, timeline, English conversation, error, Arabic, settings, technical panel, domain step,
floating dialog,
mobile at 320 / 360 / 390 px, and the separate host in dark and light — **0 violations**.

Also automated: the main interface holds only the guide, language, settings, three start
actions, the question field with microphone and send, and one availability line, with no engine or model
word before or after an answer; charter colours, radii and the single shadow as computed values; no gradient,
glow or running animation at rest; no horizontal overflow at 320, 360, 390, 768, 1024 and
1440 px; controls of at least 40 px; conversation text of at least 16 px; focus kept inside the
floating dialog and returned to the launcher; nothing animating under `prefers-reduced-motion`;
no style leaking into or out of a separate host with its own global CSS.
Not done: a real screen reader, real phones, iOS Safari, Firefox. See [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md).

## 8. Test suite

| Suite | Count | Result |
|---|---|---|
| Unit and integration (`npm run check`, with type-check and lint) | 226 in 8 files | all pass |
| Browser, production builds (`npm run test:e2e`): demo bench and separate host | 26 | all pass, including real offline and real WASM inference |
