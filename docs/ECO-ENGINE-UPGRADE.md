# Eco Engine 2.0 — what changed, and what it measurably bought

Date: 4 December 2026. Scope: `src/modules/muse-ai/core/` (the Eco Engine and the pieces the
Smart Engine reuses). No language model, no neural network and no network request were added:
Eco is still deterministic code running on the device. Every figure below comes from
`npm run benchmark` on this repository; the raw files are in `benchmarks/`.

## 1. Summary

| Measured on the same questions, same machine | Eco before | Eco 2.0 |
|---|---|---|
| Right entry first — held-out questions (77) | 59 | **72** |
| Right entry in the top 5 — held-out (77) | 74 | 76 |
| Mean reciprocal rank — held-out | 0.907 | 0.931 |
| Intent recognised — held-out (74) | 62 | **72** |
| Follow-ups and references to earlier turns resolved — held-out (12) | 7 | **12** |
| Expected fact present in the answer — held-out (25) | 13 | **20** |
| Unrelated questions declined — held-out (15) | 14 | **15** |
| Answers containing a number not found in the cited entries | 0 / 63 | 0 / 73 |
| Sources shown that do not belong to a cited entry | 0 | 0 |
| Answer time, median / p95 (Node, 3 runs) | 0.53 ms / 2.2 ms | 0.76 ms / 3.7 ms |
| Memory held by index and caches | 3.3 MB | 5.0 MB |
| Index build at start-up (cold) | 51–76 ms | 100–113 ms |
| Engine code, minified / gzip | 30.6 kB / 12.0 kB | 47.0 kB / 17.7 kB |

Eco 2.0 answers more questions correctly and keeps the thread of a conversation, for 0.2 ms
more per answer, 1.7 MB more memory and 5.7 kB more download. It is still far from the
suggested 300 ms budget. Section 6 says exactly how these questions were kept apart from tuning,
and where that separation is imperfect.

## 2. The baseline

Before any change, the previous engine was frozen in a separate copy and measured with a new,
larger question set (section 6). Its weaknesses, by kind of held-out question:

| Kind | Before | After |
|---|---|---|
| Timelines and date ranges ("between 2015 and 2018") | 1 / 5 | 5 / 5 |
| Follow-ups ("and its impact?", "compare it with the previous one") | 5 / 9 | 9 / 9 |
| Paraphrases | 3 / 6 | 5 / 6 |
| Synonyms and cross-language terms | 2 / 4 | 3 / 4 |
| Negation ("not future scenarios") | 0 / 1 | 1 / 1 |
| Greetings and "what can you do?" | 0 / 2 | 2 / 2 |
| Factual (who / when / how many) | 9 / 10 | 10 / 10 |
| Unchanged: definitions 6/6, explanations 4/4, misspellings 4/5, word forms 3/3, abbreviations 4/4, years 2/2, comparisons 4/4, recommendations 2/3, navigation 2/2, on-site context 2/2, Hassaniya 3/3, future scenarios 3/4 | | |

The old engine had one flat synonym list, one BM25 pass, no notion of a date range, a
single "last cited" memory and whole-field answers. Those are the things that were rebuilt.

## 3. The pipeline

```
question
  1 normalise ──► 2 understand ──► 3 expand ──► 4 retrieve ──► 5 rerank ──► 6 passages
                                                                                │
  11 suggest ◄── 10 validate ◄── 9 compose ◄── 8 select evidence ◄── 7 resolve context
```

| # | Stage | File | What it does |
|---|---|---|---|
| 1 | Language processing | `core/nlp/normalize.ts` | Unicode folding, accents, Arabic letter variants and digits; light stemming (French/English plurals, `-aux`, `-ies`, final `e`; Arabic article, attached prepositions, `-ات`). No stemming library. |
| 2 | Query understanding | `core/nlp/queryAnalysis.ts` | 17 intents; question type (who / when / how many / why / how); years, ranges ("between", "since", "before", decades); themes; requested level (simple / detailed / child); comparison targets; negation of "future"; references to earlier turns ("it", "the previous one", "another"). Words that only express the request are removed from the topic. |
| 3 | Controlled expansion | `core/nlp/concepts.ts` | 51 concept groups in French, English and Arabic. *Equivalents* (translations, abbreviations) are added with weight 0.55, *related* terms with 0.25, the visitor's own words keep 1. At most 24 added terms. Hosts add groups through the `synonyms` prop. |
| 4 | Retrieval | `core/retrieval/keywordIndex.ts` | MiniSearch BM25 over eight weighted fields (title 4, names 3.2, keywords 3, year 2.5, summary 1.8, category 1.5, body 1.1, notes 0.9). Proper names, acronyms and codes are extracted from each entry into their own field. Prefix matching from 4 letters, 1 typo from 5 letters, 2 from 9. |
| 5 | Rerank | same | The 12 best candidates are re-scored with: lexical score, rarity-weighted coverage of the question, title match, name match, adjacent-word (phrase) match, year, theme, the visitor's current room. |
| 6 | Passages | `core/engines/eco/passages.ts` | Entries are split into typed sentences (definition, context, technical, impact, simple, scenario), built lazily and cached. An entry with one sentence covering the question outranks one with scattered matches. |
| 7 | Conversation context | `core/context/conversationState.ts` | Remembers ids only: current focus, previous focus, entries cited last, entries already shown. "It" resolves to the focus; after a list the engine asks which entry is meant instead of guessing. |
| 8 | Evidence selection | `core/engines/eco/ecoEngine.ts` | Picks the sentences that answer the question type (a sentence with a name for "who", with a year for "when", with a number for "how many"), drops near-duplicates (similarity ≥ 0.6). |
| 9 | Composition | `ecoEngine.ts`, `compose.ts`, `templates.ts` | Intent-specific structures: entry record, list, timeline, two-column comparison, recommendation, clarification. The same blocks are rendered by the interface and flattened to text for copy and read-aloud. |
| 10 | Validation | `core/retrieval/thresholds.ts`, `ecoEngine.ts` | Outcome is one of *supported*, *partial*, *clarification*, *insufficient*, *out-of-scope* (section 5). |
| 11 | Suggestions | `ecoEngine.ts` | Follow-ups are generated from the answer and the conversation state, and each one is itself tested to produce a grounded answer. |

Everything is configured in one place, `core/engines/eco/config.ts`.

## 4. What each stage contributes (ablation)

Each row switches one stage off and re-runs the full benchmark
(`MUSE_ABLATE=stemming npm run benchmark`; results in `benchmarks/eco-v2-ablation.json`).

| Configuration | Tuning top-1 (77) | Held-out top-1 (77) | Held-out fact in answer (25) | Blind top-1 (24) | Median |
|---|---|---|---|---|---|
| Full engine | 75 | 72 | 20 | 22 | 0.75 ms |
| without stemming | 74 | 72 | 20 | 22 | 0.91 ms |
| without expansion | 73 | 68 | 19 | 22 | 0.68 ms |
| without rerank | 72 | 71 | 19 | 21 | 0.98 ms |
| without passages | 75 | 71 | 17 | 21 | 0.79 ms |
| without all four | 73 | 66 | 16 | 21 | 0.66 ms |

Reading it honestly:

- **Expansion** is the largest retrieval gain (+4 held-out). **Passages** matter most for the
  content of the answer (+3 facts present), less for ranking.
- **Stemming** changes one tuning question and no held-out ranking; without it one unrelated
  held-out question is wrongly answered. It is cheap, but on this small collection it is not
  what makes the difference: prefix and typo matching already cover most word forms.
- With all four stages off the engine still reaches 66 / 77, above the old engine's 59. The
  rest of the gain comes from stages that cannot be switched off independently: query
  understanding (ranges, negation, question types), conversation state and the evidence rules.
- The rerank weights were grid-searched on the tuning split only; every combination tried gave
  the same tuning score, so moderate values were kept. They are not finely tuned and probably
  do not need to be at this collection size.

## 5. When Eco declines to answer

Scores are relative to the collection (1 ≈ an exact title match), so the rules survive a change
of knowledge base. An answer is given only when:

- at least two of the question's words are found, and the match is solid; or
- one word is found and it is distinctive: it names the entry (title, keyword, proper name) or
  matches as strongly as a title does. A generic word found in a text is not a topic
  ("what will the weather be *tomorrow*").

Coverage counts each word by its rarity in the collection, and a typo-tolerant or prefix match
counts 0.6 of an exact one. On top of that, a who / when / how-many question whose best entry
contains no sentence of the right type, on evidence that is not strong, is not answered.

| Outcome | Shown as | Example |
|---|---|---|
| supported | plain answer | "What is CRISPR?" |
| partial | answer + a note saying what is missing or uncertain | "mobile clinic 2032" → the 2038 scenario, with "no entry for 2032" |
| clarification | question back to the visitor, with the candidates | "What is its impact?" after a list |
| insufficient | "close entries exist, nothing answers this" + up to two entries | needs two shared words, or a naming word carrying half the question |
| out-of-scope | explicit refusal with the museum's themes | "Translate this sentence into German" |

No sources and no navigation are shown for the last two. In **Eco mode the Smart and Cloud
engines are never invoked**: the router strips any semantic ranking from the request and the
test suite checks, with the model installed in a real browser, that only the Eco stage ran.

## 6. How the questions were kept apart from tuning

`tests/benchmarks/benchmark-dataset.json` holds 215 questions in French, English, Arabic and
Hassaniya (101 fr, 83 en, 20 ar, 11 mey), over 28 kinds, in three splits:

| Split | Questions | With an expected entry | Role |
|---|---|---|---|
| tuning | 92 | 77 | thresholds, patterns and the concept dictionary may be adjusted on these |
| holdout | 95 | 77 | written before the new engine existed; reported, not tuned on |
| blind | 28 | 24 | written after the engine was frozen; run once |

Three places where the separation is weaker than it sounds, stated plainly:

1. **The concept dictionary was written after reading the old engine's held-out failures.**
   I did not look at how the new engine failed on the held-out split, and no threshold was set
   on it, but the vocabulary was informed by it. That is why the blind split exists.
2. **The blind split was run once, then two rules were fixed.** First run
   (`benchmarks/eco-v2-blind-first-run.json`): top-1 22 / 24, top-5 24 / 24, intent 22 / 22,
   context 4 / 4, facts 8 / 8 — and only **2 / 4 unrelated questions declined**, worse than the
   old engine's 3 / 4. "Who is the richest person in the world?" and "Translate this sentence
   into German" were answered from common words. The coverage and single-word rules of
   section 5 were written in response. The blind split now reads 4 / 4, but that figure is no
   longer blind and should be read as a regression check.
3. **Later fixes came from the unit and browser tests**, not from the benchmark: a lone generic
   word ("tomorrow"), Arabic request words treated as a topic, a theme narrowed by one year
   ("medicine 2020"), and the Smart fusion rule below. After each, the benchmark was re-run to
   check for regressions; held-out top-1 moved from 71 to 72 and "fact in answer" from 21 to 20
   in the process. Both are reported as they are.

The measure "unsupported numbers" is a proxy: every number in an answer must appear in the
cited entries, the question, a named entry's year or a stated list count. It does not prove
that every sentence is supported; it catches invented figures.

## 7. Effect on the Smart Engine

Smart reuses the same pipeline and adds a semantic ranking. One rule changed: the semantic
ranking now counts only when it is evidence — its best entry clearly stands out, or, when words
found little, both rankings point to the same entry (which gives a hedged answer). A ranking
that does not stand out is ignored, so Smart cannot answer where Eco would rightly decline.

| Smart (Eco 2.0 + E5-small q8), Node runtime | Tuning | Held-out | Blind |
|---|---|---|---|
| Right entry first | 76 / 77 | 76 / 77 | 23 / 24 |
| Right entry in the top 5 | 77 / 77 | 77 / 77 | 24 / 24 |
| Unrelated questions declined | 15 / 15 | **14 / 15** | 4 / 4 |

One held-out unrelated question is still answered in Smart mode. It was not inspected, by
design; it is a known weakness of the semantic acceptance rule, not of Eco.

## 8. Knowledge base

No fact was added or changed. Two entries of the sample data referred to parts of an earlier
MUSE AI interface that no longer exist ("Privacy Center", "AIR router"); the five sentences were
reworded to describe the principle instead (`src/demo/data/sampleMuseum.ts`), and the document
embeddings were regenerated. The sample remains a 38-entry demonstration set, not the museum's
content. What the engine now derives from each entry at start-up, without touching the data:
a field of proper names and acronyms, typed sentences, and term rarity.

## 9. Still wrong

- Held-out misses in Eco: five questions (n26, n27, n31, n55, n77), not inspected. Tuning
  misses: "How did engineers make seawater drinkable…" is declined by Eco (Smart answers it,
  hedged), and "hear two black holes merging" ranks the black-hole image above LIGO.
- Blind misses: a double misspelling ("alpafold protiens") is declined, and a vague taste
  ("I like history and old books") gets no recommendation.
- Hassaniya 3 / 3 means the curated glossary covers these three questions. It is not evidence
  of general Hassaniya understanding, and no native speaker has reviewed it.
- 38 entries is a small collection. Rarity weighting and thresholds are relative, but they have
  not been measured on the real museum content. `npm run benchmark` accepts any question file
  in the same format.
- No measurement on a real low-end phone.

## 10. Reproducing

```bash
npm run benchmark                                        # Eco, all splits → benchmarks/results.json
MUSE_MODEL_PATH=/path/to/models npm run benchmark        # + Smart, model read from disk
MUSE_ABLATE=expansion,rerank npm run benchmark           # ablation
MUSE_SRC=/path/to/other/src MUSE_OUT=old.json npm run benchmark   # measure another version of the engine
npx tsx scripts/tune-rerank.ts                           # rerank grid search, tuning split only
```

## 11. After the museum-charter interface (same day)

The interface was rebuilt to the Musée de l'Humanité charter afterwards
([DESIGN-SYSTEM.md](DESIGN-SYSTEM.md)). The engine was kept; four things changed in it, and the
benchmark was re-run after each — every figure of sections 1 to 7 is unchanged:

- **Lists no longer hide entries.** A list or timeline announced "10" and showed 8. It now shows
  up to 12 and states how many are not shown.
- **Wording**: plurals are written ("6 exploits", not "6 réussite(s)"); the French vocabulary
  follows the museum's ("exploit", « Exploit historique », « Futur imaginé »).
- **Visitor phrasings of the new buttons** are understood in the four languages (« Quels
  exploits sont liés à celui-ci ? », « Découvrir une autre invention », « Quelles inventions
  puis-je découvrir ? », « Quels sont les scénarios futurs imaginés ? ») — covered by unit tests.
- **The routing explanation** of a list or "another example" answer said "nothing matched";
  it now says what happened (a local answer).

## 12. After the interface simplification (same day)

The interface was then reduced to a greeting, three suggested questions and the conversation.
Three additions to the engine make those questions real; the benchmark was re-run and every
figure of sections 1 to 7 is unchanged:

- **« Où commencer ma visite ? »** (and its English, Arabic and Hassaniya forms) is a new
  recognised request: the first three achievements, in date order, of the current exhibition
  when the host gives one, otherwise of the museum.
- **« Que puis-je découvrir ? »** is recognised as a browse request in the four languages and
  returns a selection across exhibitions.
- **« Expliquez-moi cet exploit. » without context**: when a question names "an achievement"
  with no subject, no achievement in view and nothing earlier in the conversation, the engine
  no longer answers a generic clarification: it proposes up to five real achievements to choose
  from (current exhibition first). With an achievement in view it explains that one.

These phrasings are covered by unit tests (`tests/unit/guide-ux.test.ts`), not by the
215-question benchmark, whose questions and splits were left as they were.

## 13. After the interactive redesign (same day)

The welcome screen gained guided steps (a domain to discover, an interest to follow). Two
requests were added so that those choices reach the engine instead of being answered by the
interface; the benchmark was re-run and every figure of sections 1 to 7 is unchanged:

- **A domain to browse** (`guide.domain`): every achievement the host attached to that official
  domain, in date order, at most twelve with the count of those not shown. A domain with no
  achievement is declined, never filled with something else.
- **An interest to follow** (`guide.exhibitionId`): the existing recommendation by exhibition,
  reached without depending on how the sentence is worded — which matters in Arabic and
  Hassaniya. Typed in the visitor's own words (« Je m’intéresse à l’espace… »), the same
  request goes through language analysis as before.

Both are covered by unit tests in the four languages (`tests/unit/guide-ux.test.ts`); the
advanced-search model is never run for them, since nothing has to be guessed.
