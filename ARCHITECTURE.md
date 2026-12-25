# Architecture

React renders a single static page. Vite bundles TypeScript and local SVG icons. main.tsx owns navigation and the progress ledger. Lab.tsx separates editable experiments, immutable recording playback and constrained answer checks. lessons.ts contains teaching copy, preview operations and backup validation.

## Data paths

* For M1 and M2, generate.py executes only repository-owned straight-line Python, one statement at a time, retaining locals and capturing stdout. It checks candidate assignment forms against multiple inputs. traces.json contains the resulting snapshots and accepted forms. No endpoint accepts code. A change to a script requires review and regeneration.
* At runtime the stepper indexes snapshots after completed statements. A single cancellable timeout advances playback. Changing lessons remounts the stepper. No claim is made about interpreter internals.
* Edits affect React state and the browser preview only. Length and character selection iterate code points. Whitespace removal includes Python’s extra control separators. Literal replacement avoids replacement-template expansion and handles empty searches. Browser Unicode versions may differ. Inputs are limited to 240 UTF-16 units and replacement fields to 24. Render text as text nodes. Selection processes one piece independently, so context may differ.
* Store a small versioned event history in localStorage under babel.v1. Restore only supported fields after validation. Import requires confirmation. Failed writes surface a warning. One active tab is assumed. Export contains timestamps and assessment results, no source text, code or identifiers. Treat backups as personal files. Browser storage is origin-local and can be cleared or read by other scripts on the same origin. Use a dedicated origin.
* cache.mjs fingerprints the production shell. A service worker precaches the asset list, serves matching same-origin paths and replaces old Babel caches after old clients close. No remote fonts, models, telemetry or external requests. No offline guarantee before installation or after eviction. Use localhost or HTTPS at the origin root.

## Evolution

Use IndexedDB transactions before adding large corpora or multi-tab writes. Put expensive parsing or optional inference in disposable workers with input limits and cancellation. Keep evidence spans tied to original documents. Do not add a backend for learner execution. Detailed runtime evaluation lives in DECISIONS.md.

## M2 span tracking

Disassembly.tsx stays mounted while the lesson changes inside module 02. Its source and selected code point remain local. Each stepper and exercise resets independently. pieces.ts matches non-whitespace runs with Python-compatible separators. The punctuation rule also isolates each ! without inserting synthetic source positions. Convert browser offsets into half-open Unicode code point ranges. Keep matching token objects through filtering, so repeated words remain distinguishable. Recompute the destination using surviving pieces and the separator. The language-aware comparison is separate and uses the browser’s English word segmentation where available.

## M3 repeated statements

generate.py also runs intelligence.py. Each trusted script is compiled as one unit. CPython’s tracing hook receives a line event before execution, so the recorder snapshots the preceding statement at the next line or return event. It filters by code object, restores the previous hook, captures stdout and freezes mutable values immediately. Imported class objects and builtins are excluded. Scalar types and Python representations are stored alongside JSON data to preserve tuple and Counter displays. This is a recorder for these specific small scripts, with no support for arbitrary exceptions, nested frames or user scripts.

playback.ts keeps source lines separate from steps. The active line may repeat, skip or move backwards. Branch explanations use the following recorded source position. Tally.tsx uses M2 token boundaries, a browser Map for counts and a stable descending sort for the selected prefix. Lowercase conversion is optional and differs from full Unicode case folding. No source or exercise code is added to storage.

## M4 functions and cleaning

generate.py calls cleaning.py to record seven reviewed scripts in cleaning.json. Each script defines one function. A pending statement per CPython frame allows a call to pause while the function body runs. The call event captures parameter binding, return captures the outgoing value, and the next module line event captures the completed assignment. Local names carry a local prefix. Callable references are shown by name and type without memory addresses. Imported internals are excluded. The recorder targets these small scripts only and has no path from browser input to exec.

CleaningLab.tsx retains an optional edited source while moving between M4 lessons. Lesson changes reset enabled rules to the current lesson. cleaning.ts computes every stage anew from the source in documented display order. Restoration disables all stages. Reset also discards edits and loads the current fixture. The UI warns when the optional removal of the standalone lowercase word “not” fires. This narrow check does not detect negation generally. No scripts, input, transformed text or library models are sent to a service.

## M5 candidate extraction

lesson_trace.py contains the trusted script tracer shared by M4 and M5. patterns.py generates fixed CPython recordings, exercise answers and re.finditer reference spans in patterns.json. The interactive browser lab never calls the Python recorder. It uses a deterministic parser in matcher.ts. The scanner compares code points, tries alternatives in order and advances past each complete match. It checks word edges using Unicode letters, numbers and underscore. Python and the browser can have different Unicode versions.

The lab accepts up to 1,200 source and 96 pattern UTF-16 units. Four alternatives at most can combine literal characters, word boundaries, escaped punctuation, ASCII digit classes and fixed digit repeats from one to six. Each alternative must consume text. Unsupported constructions produce a diagnostic. There is no dynamic regular expression compilation, recursion or backtracking. Work per field is bounded by source length times total rule width. Only ten evidence buttons appear at once.

Detective.tsx preserves the source separately from lesson rules and offers one explicit handoff into Records. Results use half-open code point offsets. Every field has a selectable list of literal source matches. A missing match yields an empty list. Invalid rules block the combined record. Browser-only calendar checks distinguish invalid dates and ambiguous slash dates. No output silently normalises a date or classifies a money match as pay. Raw text, patterns and records never enter backups or service worker caches.

## M6 document mathematics

languageMath.ts tokenises short editable documents using the existing whitespace splitter. A first-seen vocabulary gives both rows the same positions. A Map tallies exact spellings before the rows are assembled. Vector comparisons use paired products and Euclidean lengths. The cosine result is null if either length is zero. The component exposes that state as undefined and keeps it distinct from a numerical zero.

The TF-IDF page can include a third document in the corpus. Document frequency counts rows with a positive value for a term. The weight uses the raw term count times smoothed IDF, calculated as 1 + ln((1 + N) / (1 + df)). The rows remain unnormalised. Cosine is calculated separately on counts and weights. Browser figures use full floating point precision before formatting.

language_math.py uses standard-library math and the existing author-only tracer. It records fixed Python programs, predictions and solved templates. Browser edits are transient and stay outside the trace data and progress backup.

## M7 topic classification

classifier_data.py defines a fictional labelled corpus with source families and a fixed partition assignment. Validation rejects families and token-equivalent copies spanning partitions. Exact token-sequence copies within a partition are excluded from both fit and scoring. Labels must agree across copies. The ASCII tokenizer is fixed before the split. CountVectorizer learns its columns from training only.

classifier_demo.py fits scikit-learn pipelines for logistic regression and multinomial Naive Bayes. Each has a baseline and a second version with one mixed training label changed. The exported model contains its class and vocabulary order, per-class offsets and feature weights. Logistic regression stores one zero row and the fitted positive logit. Naive Bayes stores class log priors and feature log probabilities. The browser counts terms, sums scores and uses a stable softmax. For binary logistic regression this is equivalent to applying the sigmoid to the score difference. The first class wins exact ties. Held-out predictions and metrics are recomputed locally using the chosen exported fit.

The browser has neither NumPy nor a Python runtime. The four sets of coefficients, corpus and reference probes total about 21 kB of source JSON. The author-only recorder adds about 64 kB of lesson JSON. The app serves these as bundled static data and caches the built shell for offline use. Edits never enter the fixtures or progress backup. The reference code does not accept uploads or browser text.

## M8 recorded linguistic analysis

entity_model.py loads the pinned English spaCy pipeline once per authoring process. It exports token spelling, part of speech, relation, head index and the model’s sentence boundaries, plus entity labels and source ranges. The recordings use the same pipeline and existing Python step tracer. The stepper summarises the contents of Language, Doc, Token and Span objects. It captures actual properties and printed output. Source selection drives both the inspector and the matching trace.

All ranges use Python’s half-open Unicode code point convention. Browser highlighting slices Array.from(text) to account for characters outside the basic multilingual plane. Review pairs exact ranges first. Remaining authored spans can pair with one unmatched overlapping prediction, choosing the largest overlap in source order. The browser reports label and boundary differences and unpaired predictions. Reference readings come from the fictional examples. The corpus demonstrates specific behaviours and cannot estimate overall accuracy.

The browser bundles about 200 kB of source fixture JSON before minification. It uses static data for all spaCy views. The Tokens lesson also uses the existing local whitespace splitter for editable text. Neither edited text nor selected spans enter progress storage.

## M9 sentence embeddings

meaning_record.py sends the original fictional examples through Sentence Transformers with the pinned all-MiniLM-L6-v2 model on CPU. It keeps 384 unit-normalised coordinates per sentence, rounded to eight decimal places for storage. Reference scores come from the full model outputs. The Python stepper captures real execution and shows a six-value summary for long vectors. Source strings, model revision, tool versions, recorded coordinates and reproducible examples are included in a single compact fixture.

The browser reuses the M6 cosine implementation and recomputes similarities and rankings on the stored vectors. It breaks ties by input order. The word-count comparison uses lowercase ASCII letter sequences and a shared vocabulary. Edited queries only use this method. An empty query has a zero count vector and undefined cosine. The lab compares three authored candidates at a time. It stores no user text and has no vector index or external query endpoint.

The optional author workflow only loads the model from a local directory. The hash list in meaning_model_files.json validates the expected weight and configuration files. The static bundle contains vectors and replay data. Browsers use the same offline cache as earlier lessons.

## M10 masked-language model

transformer_model.py verifies the local Hugging Face checkpoint files, uses eager attention on CPU and requires all weights used by BertForMaskedLM to load from the checkpoint. The authoring runner sets evaluation mode and disables gradients. Each recorded prompt has one explicit mask. The tokenizer supplies vocabulary IDs and source offsets with inserted boundaries distinguished from source spans. transformer_record.py captures input and final token states, two layers of two attention heads, the masked logits’ highest five entries and the remaining log-sum-exp.

The large inspector fixture is in a lazy browser chunk. The offline worker pre-caches that chunk with the rest of the app and claims the document after activation. Compact Python trace values are in the main bundle. Browser softmax reuses the recorded aggregate for the rest of the vocabulary. Adjusting a displayed logit changes one exponential weight and then the denominator for all outputs. The probabilities sum over all 30,522 vocabulary entries. Raw checkpoint weights stay in the authoring directory.

The head-removal comparison uses a real PyTorch head mask in a second inference run on the same prompt. It records both outcomes. It tests the effect of that specific intervention. A displayed attention cell by itself gives no causal evidence about the final answer.

## M11 local document analysis

DocumentWorkspace.tsx separates the document library from the Inspect, Compare and Skills views. workspaceImport.ts validates bounded UTF-8 TXT, CSV and JSON before returning a batch of drafts. Its CSV parser tracks quoted fields and escaped quotes across line breaks. JSON selects only the accepted title and text fields. Every draft retains the text verbatim and may include its source filename and logical record number. Store limits are 12 documents and 12,000 UTF-16 units per document. TXT and CSV files can be up to 256 KiB. JSON files can be up to 8 MiB so a full library report can be restored.

workspaceStore.ts stores originals in an IndexedDB database separate from learning progress. Batch adds verify capacity inside the same transaction as the writes. Saving an edit replaces the stored original for that document and recomputes findings. If opening storage fails, the workspace reports that its current library only lasts for the session. Learning backup and service worker caches contain no documents. The same-origin worker precaches the static workspace and lesson chunks for offline use.

workspaceAnalysis.ts recognises explicit pay cues with supported currencies, labelled or simple inline location phrases, and names from a fixed technology alias list. Preserve amounts, periods and supporting language as written. Findings keep zero-based Unicode code point offsets with the end excluded. The UI highlights the selected range in the original. Compare reuses word-count cosine from M9 and compares the sets of tracked technologies. Skills counts both occurrences and distinct documents. There is no model inference, salary normalisation, candidate scoring or location lookup.

JSON export includes original text, source metadata and evidence. Reimport validates the document fields, creates new document IDs and recomputes findings. The findings CSV escapes cells and prefixes spreadsheet formula-like values as text. It includes source filenames and record numbers when available. Report downloads are local Blob URLs. Store and import limits keep processing bounded in the browser without a new dependency or worker.

## M12 independent Python checks

Challenges opens the lazy Academy view and offers lesson transfers separately. The Academy keeps edits in component memory and sends the current exercise ID and source to one dedicated module worker. Pyodide 0.27.7 loads from a versioned same-origin public directory. Its five runtime files are copied by the build and excluded from core precaching. Optional offline saving selects exactly those files in a separate versioned Cache Storage entry. The core worker serves them when present and preserves the current Python cache across app updates. Restarting the runtime uses a new worker. Leaving the Academy, cancelling startup or cancelling a check terminates it.

The trusted runner parses the submission using CPython's AST. It compiles one `solve` function with the prescribed positional parameters and a bounded grammar and globals dictionary. Imports, arbitrary attributes, nested functions, unrestricted calls and browser or file APIs are outside that grammar. The evaluator places limits on source, syntax tree size, numeric and sequence growth and executed Python lines. The browser discards the worker after a three-second check timeout or a 45-second startup timeout. These are educational limits. Browser and operating-system memory limits apply.

The fixtures contain public examples and separate additional cases generated by the trusted Python solutions. Each case runs with fresh globals. Checks compare returned values and their types and do not compare source strings. Runtime feedback shows a public example's actual and expected values. Additional cases report pass status and a short edge-condition description. The browser ships these fixtures, so they are unseen in the normal learner flow and inspectable by anyone with access to app assets.

Lesson IDs and event fields stay stable. The app reads `babel.v2` and falls back to `babel.v1` for migration. Version 2 adds an Academy task ID, a resume flag and a separate chronological history of hints, solutions and attempts. Import validates the two progress formats and removes unknown fields. The editor, case results and document library stay outside progress backups.

## M13 release lifecycle

The production worker requests a complete cache of the build's core paths, including icons and notices. A failed precache leaves the previous worker active. A waiting worker activates when the old clients close. Settings reports installation and update availability. Worker activation removes retired Babel shell caches and versioned runtime caches while retaining the current optional Python files. LocalStorage and IndexedDB are outside worker cache changes.

The compact navigation moves focus into its modal, closes with Escape, and restores focus to the opener. Navigating to another area focuses its heading. The stepper announces a short explanation while leaving variable values and execution history available for inspection. Vite emits bundled JavaScript dependency notices for each production build.
