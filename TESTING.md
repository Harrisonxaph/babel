# Verification

Use Node 24 and CPython 3.12 from the repository root. Activate a Python virtual environment for the authoring and verification dependencies. On Windows activate with .venv\Scripts\Activate.ps1.

```sh
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements-authoring.txt
npm ci
npx playwright install --with-deps chromium webkit
npm test
```

On Windows install Playwright browsers without the Linux dependency switch. Optional CHROME and WEBKIT environment variables select compatible executables. Set SHOTS=1 to refresh Chromium evidence in docs. Stop unrelated servers on port 4173 before testing. Tests run locally with no paid CI.

* Run python generate.py after reviewing author-owned scripts. Run python -m unittest to compare the entire generated fixture with the committed file, verify stdout, snapshots, unchanged inputs and edge cases.
* npm test also typechecks application sources, builds production assets, generates the offline worker and serves dist to Playwright. Use a fresh browser context to avoid a stale worker.
* Check both engines at 375, 390, 430, 768, 820, 1024 and 1440 CSS pixels for page overflow. Axe scans the first lab at 375 and 1440. Inspect screenshots for legibility, clipping and hierarchy. Exercise phone controls with touch, typed predictions, retries, repair, playback, reset, import, export and offline navigation.
* Manual release checks include keyboard order, VoiceOver, reduced motion, input zoom, virtual keyboard, orientation changes, small and large text, cold start, storage pressure, iOS installation and cache upgrades. Automated checks cannot establish physical-device performance or full accessibility conformance.

M2 adds a comparison against CPython for all six samples, code point offsets after emoji, repeated words, empty lists, punctuation, separators, selection across lessons, constrained implementation, offline resume and an axe check of the mobile Tokens lesson. SHOTS=1 also captures the new Split view at phone, tablet and desktop sizes.

M3 extends the default suite with Python loop line sequences, filtered output, independent dictionary snapshots, empty input, ties, Counter parity and regenerated recordings. Browser checks include the active loop line, previous values, prefix controls, repair, language rules, offline resume, seven widths and axe on Frequencies at 375 and 1440. SHOTS=1 captures that lesson. The test server requires an unused port 4173 and uses strict binding to avoid stale previews when cloud process IDs are recycled.

M4 compares each browser rule with a fixed CPython result. Check call order, parameter visibility, return before caller assignment, empty input and reconstruction of each constrained exercise. Browser checks cover multiline entry, combining rules, losing negation, restoring exact spaces, carrying edits between lessons and offline resume. Check the active lesson remains visible after viewport changes. Axe scans the stop-word warning at 375 and 1440. SHOTS=1 captures the same warning at three widths.

M5 adds CPython checks for regenerated scripts, reused calls, dictionary fields, solved exercises and source spans. Playwright compares all seven samples with Python, tests astral offsets, boundaries, repeated matches, hostile and oversized patterns, calendar ambiguity, leap years, false positives, missing fields and offline resume. Touch checks include a 1,200-match input, changing rules, inspecting components and reusing a rule in Records. Axe scans Salary at 375 and 1440. SHOTS=1 records the budget example at 375, 820 and 1440.

M6 tests reference counts, matrices, products, lengths, cosine and weights from CPython, including distinct spellings, nested-loop snapshots, proportional vectors, orthogonal vectors, empty inputs and corpus size changes. Touch checks cover editing, zero-vector guidance, adding a third report, exact-form implementation and offline resume. Axe scans the TF-IDF lab at 375 and 1440. SHOTS=1 records the weighted comparison at three widths.

M7 compares every browser prediction, probability and contribution sum against exported scikit-learn reference cases. Python tests enforce family isolation, canonical-copy isolation, deduplication and train-only vocabulary. They check model parameters within floating-point tolerance and reconstruct the lesson solutions. Touch checks cover label practice, copy inspection, unseen terms, a model disagreement, metric denominators, offline resume and version 1 compatibility. The metrics view is checked by axe at 375 and 1440 and captured at three widths.

M8 regenerates spaCy fixtures using the pinned model in requirements-authoring.txt. Python tests check exact generated records, source slices, model sentence roots, prediction mistakes and solved exercise reconstruction. Playwright checks offsets after emoji, label and boundary differences, navigation from a token to its head, trace changes on sentence selection, coding practice, offline resume and all seven widths. Axe scans the Review view at 375 and 1440. SHOTS=1 captures a missing entity at three widths.

## Optional M9 recording verification

The normal tests check stored vectors and browser score parity. To reproduce the MiniLM vectors, activate the authoring virtual environment and install the optional packages. The following CPU wheel was used on Linux. On macOS install PyTorch 2.8.0 from PyPI. Run these commands only when regenerating or verifying the model output.

```sh
python -m pip install 'torch==2.8.0+cpu' --index-url https://download.pytorch.org/whl/cpu
python -m pip install -r requirements-meaning.txt
python -c 'from huggingface_hub import snapshot_download; from meaning_model import MODEL_ID, MODEL_FILES, REVISION; snapshot_download(MODEL_ID, revision=REVISION, allow_patterns=list(MODEL_FILES), local_dir="/tmp/babel-minilm")'
BABEL_MEANING_MODEL_DIR=/tmp/babel-minilm python meaning_record.py
BABEL_MEANING_MODEL_DIR=/tmp/babel-minilm python -m unittest
```

The explicit snapshot command obtains the weight and tokenizer files. The recorder verifies the file digests and loads from the local directory with remote code disabled. Vector comparisons tolerate small floating-point differences. Playwright covers coordinate inspection, rank changes, the negation example, empty input, code practice and offline resume. It scans the Failure view with axe at 375 and 1440. SHOTS=1 captures it at 375, 820 and 1440.

## Optional M10 recording verification

Use the same authoring environment as M9 with Torch 2.8.0 on CPU, Transformers 4.57.3 and tokenizers 0.22.2. The optional requirements-meaning.txt includes the pinned Transformers and model-download dependencies. Fetch only the three files in the M10 digest manifest. The normal test suite checks shapes, offsets, normalisation and the intervention from the saved fixtures.

```sh
python -c 'from huggingface_hub import snapshot_download; from transformer_model import MODEL_ID, MODEL_FILES, REVISION; snapshot_download(MODEL_ID, revision=REVISION, allow_patterns=list(MODEL_FILES), local_dir="/tmp/babel-bert-tiny")'
BABEL_TRANSFORMER_MODEL_DIR=/tmp/babel-bert-tiny python transformer_record.py
BABEL_TRANSFORMER_MODEL_DIR=/tmp/babel-bert-tiny python -m unittest
```

On an ordinary run, the optional BERT regeneration test skips when BABEL_TRANSFORMER_MODEL_DIR is unset. With the directory supplied it checks actual logits, hidden states, attention rows and the head-removal result. Browser tests cover subword source offsets after emoji, changing context, attention controls and matrix scrolling, softmax adjustments, the intervention, all seven widths and a scoped axe check. They also verify that the lazy tensor chunk opens offline after the cache installs, including on the first visit to the module.

## M11 workspace verification

The Python suite regenerates and checks the four document recordings and their solved practice forms. Playwright checks UTF-8 handling, CSV quoting and multiline fields, malformed inputs and limits, salary cues, missing fields, alias boundaries, exact ranges after emoji, mention counts, comparison and spreadsheet protections. The browser walkthrough installs the offline cache, exercises both downloads, edits and restores a document offline, confirms deletion and opens the Python lessons. It also verifies an offline first visit with TXT, CSV and JSON imports. The workspace runs at all seven widths and axe scans it at 375 and 1440. Set SHOTS=1 to capture the source highlight at 375, 820 and 1440.

## M12 Academy verification

After editing academy_tasks.json, run `python academy_fixtures.py`. The generated cases and the runner are covered by unittest. The tests reject sample-only answers and disallowed syntax, cover return types and Unicode, accept alternate valid implementations and exercise runtime bounds.

Playwright starts the pinned browser interpreter in both engines, checks the faulty starter and a repair, confirms that a sample-only solution fails the additional cases, saves and restarts the worker offline, removes the optional cache and imports a version 1 backup. The suite covers hint history before and after resuming, preservation of independent evidence, worker cancellation and version 2 export without source code. The Academy is checked at all seven widths, with axe scans at 375 and 1440. SHOTS=1 captures a checked exercise at 375, 820 and 1440.

Browser tests on Linux do not substitute for a WebKit memory and interaction pass on physical iPhones and iPads. For M13, measure initiation time and peak memory with and without the offline copy, and check quota eviction and tab restoration using the actual devices.

## M13 release candidate

The release tests exercise keyboard and focus state, reduced motion, a recorded execution announcement, privacy during local editing, install icons, bundled licences, backup recovery and the compressed core shell budget of 330 KiB. The upgrade test serves two complete builds in sequence on one local origin. It interrupts precaching, checks the old build offline, then activates the new build after old tabs close. It verifies workspace text, last lesson, cached Python and unrelated cache retention.

Run the upgrade test against a saved M12 build by setting `BABEL_PREVIOUS_DIST=/absolute/path/to/m12/dist`. The default test creates its own earlier-shell fixture. Run `npm test -- --workers=2` for both engines. Set SHOTS=1 for the M13 keyboard navigation and Settings captures.

For local measurements, run the production preview in one terminal. In another terminal use `node scripts/measure-release.mjs http://127.0.0.1:4173`. The tool reports fresh-context and offline timings and, on Linux, samples total browser-process-tree RSS. That aggregate includes shared pages and browser infrastructure. Run it separately from the regression suite when recording results. Physical-device procedures and recovery steps are in the [qualification record](RELEASE_QUALIFICATION.md).

To verify the GitHub Pages build, run `npm run build:pages`, then `npx vite preview --outDir dist-pages --base /babel/ --port 4174 --strictPort`. Run `node scripts/check-pages.mjs http://127.0.0.1:4174/babel/` in a separate terminal. The same check accepts the published Pages URL.
