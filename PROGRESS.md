# Build 03 review

M0 and M1 implemented. Next proposed gate is M2 Text Disassembly. No public deployment or advanced NLP runtime.

## Engineering correctness

CPython 3.12.14 regenerated the recorded examples. An initial replacement test allowed a reversed mapping to look like an unchanged copy. Added a source containing bot to distinguish the forms. Predictions and fixed assignments now originate from Python. Confirmed preserved source, literal replacement, empty input, Unicode, output and local backups. Corrected JSON module imports and resume on an empty history.

## Beginner suitability

Added a comparison of print(text) and print("text") with the edited sentence. The recording is explicitly separate. Workshop opens with a blank assignment. Challenges opens on a spacecraft transfer prompt. Assisted answers are separate and independent mastery is unavailable. A fixed form may reject other correct Python. Guided completion records reaching the last line, not comprehension. User text is ephemeral and switching lessons resets the sample.

## Mobile interaction

Inspected Chromium captures at [375](docs/375.png), [820](docs/820.png) and [1440](docs/1440.png). Stacked panels keep code legible on phones. The lesson strip scrolls to the current selection. Added a banner landmark after the first axe scan. Menu includes a dismissal control and Escape handling.

## Recorded verification

* npm test passed. Two Python tests and eight Playwright project tests across Chromium and WebKit on Linux. Temporary Debian shared libraries supported the local WebKit runner.
* All seven CSS viewport widths passed the overflow check in both engines. Axe reported no violations on the first laboratory view at 375 and 1440. Touch controls, pause/restart, replay, attempts, restore and offline reload passed.
* TypeScript and Vite production build passed. Main JS 79.24 kB gzip and CSS 2.38 kB gzip. Vite reports client directive warnings from Lucide modules in this client-only build.
* No physical iOS device, Safari installation, screen reader, field performance, user study, model benchmark or full accessibility audit. See TESTING.md for remaining release checks.

## M2 · Text Disassembly

* Engineering review covered all six new traces, CPython output formatting, half-open code point spans, punctuation, repeated text, offline resume and preservation of the first seven lesson IDs. Version 1 storage remains local.
* Teaching review separated list construction, reading from either end, slicing, joining and token rules. Printed predictions now come from captured Python output to preserve punctuation and quoting. Empty indexing explains the failure while empty slicing returns a list.
* Mobile review included touch interactions and Chromium screenshots at [375](docs/m2-375.png), [820](docs/m2-820.png) and [1440](docs/m2-1440.png). No physical device or screen reader tests.
* npm test passed with three Python tests, typecheck, production build and twelve Playwright project cases across Chromium and WebKit. The limited axe scans passed. Lucide client directive warnings remain.
* The language-aware comparison uses browser English rules and can vary by engine. No unrestricted code execution. Next proposed milestone is M3 Word Intelligence.

## M3 · Word Intelligence

* Engineering review covered repeated CPython line events, skipped blocks, loop exit, immutable snapshots of mutable dictionaries, empty input, repeated commands and stable ties. The inspector uses Python representations to distinguish tuples and Counter objects from JSON lists and mappings.
* Teaching review separated loop assignment, branching, a single key, all keys, Counter and sorting. The live command reader and fixed Python stepper have independent positions. The recorded sample covers every line and exercises use real scripts with a missing line. Marking still checks a specific form.
* Mobile review found an accessible name in a different order from the visible word and position. Removed the override. [Phone](docs/m3-375.png), [tablet](docs/m3-820.png) and [desktop](docs/m3-1440.png) show the third update of the manual dictionary.
* No physical iOS device, screen reader or learner study. No hosted code execution. Next proposed gate is M4 Cleaning Laboratory.
* npm test passed with five Python tests, TypeScript, production build and 16 Playwright project cases across Chromium and WebKit. All four M3 cases passed again after adjusting screenshot scroll position. Seven widths checked. Limited axe scans passed. Lucide client directive warnings remain.

## M4 · Cleaning Laboratory

* Engineering review traced parameter binding, local reassignment, return, caller assignment and printing separately in CPython 3.12. Reconstructing the missing lines restores the original scripts. Browser tests compare each rule with a Python sample, preserve the source across combinations and restore exact whitespace. Renamed the component to avoid a case-insensitive module resolution conflict.
* Beginner review added complete two-line function practice with an indentation control, a warning about removing “not” and counterexamples for suffix stripping and unknown dictionary entries. These English rules are deliberately limited. Template matching still cannot establish independent mastery.
* Mobile review covered the [phone](docs/m4-375.png), [tablet](docs/m4-820.png) and [desktop](docs/m4-1440.png) captures. Re-centred the active lesson on resize, arranged module buttons in two columns on smaller screens and explained line wrapping beside the stepper.
* No physical iOS or assistive technology session. No model files or hosted execution. M5 Pattern Detective is the next proposed milestone.
* Final npm test passed with seven Python tests, TypeScript, production build and 20 Playwright cases across Chromium and WebKit. All seven requested viewport widths passed. Limited axe scans passed. Main JavaScript was 95.79 kB gzip. Lucide client directive warnings persist.

## M5 · Pattern Detective

* Engineering review compared fixed browser matches and code point offsets with Python re.finditer. Extraction calls use the same author-only recorder as M4. Earlier recording files remained unchanged. The live parser rejects unsupported patterns and oversized input before scanning. A copied rule stays in memory.
* Beginner review connected literal matching, repeated digits, currency, ambiguous dates, exact technology names, function reuse and named fields. The worked advert includes a kit budget so the learner can diagnose a false salary match. No missing information is invented. A narrow pattern can miss other valid spellings or capture part of a longer value.
* Mobile review covered [phone](docs/m5-375.png), [tablet](docs/m5-820.png) and [desktop](docs/m5-1440.png) captures. Numbered buttons and source positions supplement the highlight. Ten buttons per page keep a very long match list navigable.
* The browser uses a restricted pattern language. Fixed Python scripts and exact-form exercises remain separate. Physical iOS and screen reader testing are outstanding. Next proposed gate is M6 Language Mathematics.
* Final npm test passed with nine Python tests, TypeScript, production build and 26 Playwright project cases across Chromium and WebKit. Seven requested viewport widths checked. Limited axe scans passed. Main JavaScript was 104.00 kB gzip. Lucide client directive warnings persist.

## M6 · Language Mathematics

* Engineering review verified a shared vocabulary, aligned rows and count provenance against the Python fixtures. The browser guards zero-length comparisons, retains full precision through weighting and keeps old progress IDs valid. The additional report changes document frequency without changing A or B’s raw counts.
* Beginner review starts with exact word counts before introducing arrays of numbers, tables, products, lengths and logarithms. Each lesson includes fixed prediction, repair, implementation and transfer. The TF-IDF lab uses raw counts, smooth IDF and no row normalisation. The same string can receive different weights in different document collections.
* Mobile review covered explicit input labels, scrollable matrix columns and six module buttons arranged in two columns at narrow widths. Visual evidence is available for [phone](docs/m6-375.png), [tablet](docs/m6-820.png) and [desktop](docs/m6-1440.png).
* Physical iOS and screen reader testing remain outstanding. The next proposed milestone is M7 Document Classifier.
* npm test -- --workers=2 passed with 11 Python tests, TypeScript, the production build and 32 Playwright cases across Chromium and WebKit. The seven viewport widths and scoped axe checks passed. Main JavaScript was 112.28 kB gzip. Lucide client directive warnings persist.

## M7 · Document Classifier

* The engineering review reproduced both scikit-learn pipelines and both training-label variants, then compared local scores with recorded Python predictions. Duplicate families and token-equivalent copies cannot cross the split. The held-out vocabulary stays out of the fitted features.
* The beginner review checked that the learner can label each training report, identify an unseen word, explain a model disagreement and trace a matrix cell back to examples. The lab distinguishes a zero score from an undefined metric. Training is replayed through genuine Python snapshots while the browser scores with preset fits.
* The mobile review covered [phone](docs/m7-375.png), [tablet](docs/m7-820.png) and [desktop](docs/m7-1440.png) captures. Touch verification includes the model comparison and the metric subset view. Physical iOS and screen reader sessions remain outstanding.
* Model probabilities are illustrative for this small fictional corpus. Practice labels stay in memory. The model lessons offer a choice of two fitted editorial variants for the mixed report. Next milestone is M8 Entity Explorer.
* npm test -- --workers=2 passed with 14 Python tests, the TypeScript and production build checks, and 38 Playwright cases across Chromium and WebKit. The seven requested widths and scoped axe checks passed. The JavaScript bundle was 124.96 kB gzip. Vite reported the existing Lucide client directive warnings.

## M8 · Entity Explorer

* The engineering review reproduced the pinned spaCy annotations and verified code point spans, entity boundaries and dependency links. The test follows roots within each model-detected sentence, which matters when the model isolates an emoji. Changing the selected example also changes the Python trace.
* The beginner review walks from a token to its grammatical role, head and named span. The review includes a missed fictional name, a wrong date label, a shortened building name and an extra prediction on an emoji. The authored references describe intended readings for these examples.
* The mobile review covered [phone](docs/m8-375.png), [tablet](docs/m8-820.png) and [desktop](docs/m8-1440.png) captures. Source highlights are backed by labelled findings and selectable evidence.
* The browser replays curated spaCy recordings. The editable comparison uses whitespace splitting. Physical iOS and screen reader sessions remain outstanding. Next milestone is M9 Meaning Laboratory.
* npm test -- --workers=2 passed with 16 Python tests, TypeScript, the production build and 44 Playwright cases across Chromium and WebKit. All seven requested widths and scoped axe checks passed. Main JavaScript was 136.12 kB gzip. The existing Lucide client directive warnings remain.

## M9 · Meaning Laboratory

* Engineering review reproduced the recorded vectors using a pinned MiniLM revision on CPU and checked browser cosine against the model outputs. The fixtures preserve model provenance. The browser can score the recorded examples offline and gives undefined cosine for an empty word-count query.
* The beginner review followed the actual model values from 384 coordinates through individual products, cosine and ranking. The telescope example changes its leading passage when the scoring method changes. The negation and instruction-order examples show why ranking alone cannot verify a sentence’s meaning.
* The mobile review covered [phone](docs/m9-375.png), [tablet](docs/m9-820.png) and [desktop](docs/m9-1440.png) captures. Numeric labels accompany the score bars. The walkthrough exercises the coordinate pager, ranking switch and editable zero-vector case.
* Edited queries use word counts. Embedding comparisons use the curated recordings. Physical iOS and screen reader sessions remain outstanding. Next milestone is M10 Transformer Explorer.
* npm test -- --workers=2 passed with 18 Python tests including optional CPU regeneration, TypeScript, the production build and 50 Playwright cases across Chromium and WebKit. All seven requested widths and scoped axe checks passed. Main JavaScript was 165.74 kB gzip. The existing Lucide client directive warnings remain.

## M10 · Transformer Explorer

* Engineering review checked pretrained weight loading, the tokenizer’s source offsets, tensor shapes, all recorded attention-row sums and the full masked-token probability mass. The browser groups the remaining vocabulary into one normalisation term. Both actual recorded head-intervention outcomes reproduce on CPU.
* Beginner review starts with visible word pieces and IDs before moving into the same token’s contextual vector, attention, logits and softmax. The intervention keeps the prompt fixed and changes one head. It illustrates the difference between inspecting attention weights and testing the effect of a change.
* Mobile review covered [phone](docs/m10-375.png), [tablet](docs/m10-820.png) and [desktop](docs/m10-1440.png) captures. Attention cell percentages stay on one line. The matrix scrolls to the selected key and keeps the query labels visible. The tensor asset is separate and cached for offline first visits.
* Transformer inference uses curated recordings. The adjustment control recalculates probabilities from saved scores. Physical iOS and screen reader checks remain outstanding. Next milestone is M11 Document Intelligence Workspace.
* Full verification passed with 20 Python tests, including both optional local-model regeneration checks, the production build and 58 Playwright cases across Chromium and WebKit. All seven requested widths and scoped axe checks passed. Main JavaScript was 172.36 kB gzip and the separate transformer inspector was 73.95 kB gzip. Vite emitted the existing Lucide client directive warnings.

## M11 · Document Intelligence Workspace

* Engineering review checked bounded parsing, local storage transactions and exact evidence spans. The salary rule ignores the sample equipment budget and leaves absent advertised pay empty. Exported CSV protects formula-like cells. The workspace accepts larger JSON files so a report containing a full library can be imported again.
* Beginner review followed a quoted CSV field, JSON key lookup, an exclusive slice end and a spreadsheet text safeguard through genuine CPython traces. Learners can check a real advert finding against its evidence and compare repeated skill mentions with distinct document counts.
* Mobile review covered [phone](docs/m11-375.png), [tablet](docs/m11-820.png) and [desktop](docs/m11-1440.png) captures. The evidence button can move directly to the highlighted source when it is below the fold.
* The workspace recognises supported cues and aliases. Review the source for ambiguous wording, pay periods and technologies mentioned in exclusions. PDF and DOCX import, physical iOS and screen reader testing remain outstanding. Next milestone is M12 Independent Engineering Academy.
* Verification passed with 21 Python tests, including both optional model regeneration checks, the production build and the 68-case browser regression suite. All 10 workspace cases passed again on the final build across Chromium and WebKit. The seven responsive widths and scoped axe scans passed. Main JavaScript was 175.43 kB gzip. The separate workspace component and shared parser and analysis chunk totalled 8.67 kB gzip. Vite reported the existing bundle-size and Lucide client directive warnings.

## M12 · Independent Engineering Academy

* Engineering review compared authored reference outputs with the bounded browser runner, including equivalent valid code and sample-only code. The offline Chromium check exposed a cache mismatch with the server's `Vary: Origin` header. The service worker now uses the canonical URL for each known versioned runtime file. The core shell excludes Python from its own cache.
* Beginner review covered one counts and one evidence track, each moving from completion to debugging, blank-editor implementation and transfer. Checks show a public example's returned value and keep earlier independent evidence after help is opened. Results, retries and help events stay separate from guided lesson evidence.
* Mobile review checked [phone](docs/m12-375.png), [tablet](docs/m12-820.png) and [desktop](docs/m12-1440.png) captures. The verdict sits after the Run button so it is available before scrolling to the detailed cases. Insertion and reset controls remain available while editing.
* Optional local Python is about 13.2 MiB. One Chromium run on the Linux test environment took about 6.5 seconds to start online and 6 seconds from the offline copy. Physical iOS timing, memory pressure and screen reader checks remain outstanding. Next milestone is M13 Final Qualification.
* Verification passed with 24 Python tests including both optional model regenerations, TypeScript, the production build and 76 Playwright cases across Chromium and WebKit. All seven layouts and scoped axe scans passed. Separate touch checks exercised indentation, resizing and reset. Main JavaScript was 178.65 kB gzip and the lazy Academy interface was 5.38 kB gzip. The Vite bundle-size and Lucide directive warnings remain.

## M13 · Final Qualification

* Engineering review compared the installed M12 build with the release candidate on the same origin. An interrupted precache left the old build available offline. After successful activation, the new build retained the recorded lesson, a workspace document and the optional Python cache. The audit also verified a clean npm install and build, emitted browser licence notices and recovery from a damaged local progress record.
* Beginner review checked the distinction between a model score and a measured probability of being right, and followed recorded Python from the current line to its explanation, variables and history. [Scientific and educational review](RELEASE_QUALIFICATION.md)
* Mobile review followed keyboard navigation into and out of the compact dialog, touch interaction and resizing across the requested widths. [Navigation on phone](docs/m13-navigation-390.png) · [Settings on desktop](docs/m13-settings-1440.png)
* The candidate has release and recovery documentation. Physical iPhone, iPad and Windows checks and end-to-end VoiceOver and NVDA sessions remain open for production sign-off. [Release notes](RELEASE_NOTES.md)
* The final release checks passed in both browser engines. The full browser run passed 85 of 86 cases before the WebKit Academy scenario reached its overall timeout. The 12-case rerun passed, including that scenario. The 24 Python tests and clean production build passed. [Verification and measurements](RELEASE_QUALIFICATION.md)
