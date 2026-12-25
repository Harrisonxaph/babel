# Babel · AI Engineering Academy
Build 03 · Catalogue 17 · M13 release candidate

A local-first introduction to how programs handle human language. Edit a sentence, compare the result, then replay a recorded CPython script. Try writing a line from memory in Python Workshop.

![Word Laboratory](docs/1440.png)

[Phone](docs/375.png) · [Tablet](docs/820.png)

## Run locally

Use Node 24, npm and Python 3.12. In a terminal in the project directory run

```sh
npm ci
npm run dev
```

Open the address Vite prints. For the offline build use `npm run build` then `npx vite preview`. Serve dist at the root of an HTTPS origin or on localhost. Vercel's Vite preset works without server functions. Visit once online before trying offline. On iOS use Safari’s Share menu and Add to Home Screen. Storage may be evicted or separate between the browser and installed app. Export a backup from Settings.

## First session

1. Open Start Here. Change Indie to a dog’s name and expand the assignment to compare quoted and unquoted names.
2. Step through Python. Watch text appear, then result. Predict what will be printed before you move again.
3. Choose Length. Remove the space before the rocket and compare the count. Repair the line and try Implement with the lesson out of sight.
4. Reopen to resume the last lesson. Review attempts in Learning Progress. No login, telemetry or cloud sync.

The live lesson previews use browser operations. Their steppers replay fixed CPython recordings, and their exercises check specific Python forms. Challenges also offers a separate editor that runs supported Python in your browser.

See [testing](TESTING.md), [architecture](ARCHITECTURE.md), [roadmap](ROADMAP.md), [progress](PROGRESS.md) and [contributor rules](AGENTS.md).

See the [release notes](RELEASE_NOTES.md) and [qualification record](RELEASE_QUALIFICATION.md) for verified capabilities, offline recovery, and the remaining physical-device checks.

## Text Disassembly

Open Language Laboratory and choose **02 · Text Disassembly**. Select a word, then try First, Last, Slice and Join with the same sentence. In Tokens, compare three ways to break a message into pieces. Edits persist between these six lessons until you leave the module or reset.

[Phone](docs/m2-375.png) · [Tablet](docs/m2-820.png) · [Desktop](docs/m2-1440.png)

## Word Intelligence

Select **03 · Word Intelligence**. Visit the robot’s commands in order. Step through Loops to see Python return to the same line, then use Conditions to skip commands. Build up a dictionary, compare it with Python’s Counter and inspect the order when two commands tie.

The command reader previews an editable prefix of your sentence. The Python stepper runs through a fixed recording and has its own position. Selecting Read all shows the preview for the whole sentence.

[Phone](docs/m3-375.png) · [Tablet](docs/m3-820.png) · [Desktop](docs/m3-1440.png)

## Cleaning Laboratory

Open **04 · Cleaning Laboratory**. Step into a Python function, inspect its parameters, then watch the return value reach the caller. In Implement, type the function header and use New indented line to insert a newline and four spaces.

In Stop words, switch on removal of “not” and compare the warning with the original. Expand Combine rules, try punctuation and whitespace changes together, then Restore original. Reset loads the lesson sample again. Edits stay in memory only.

The suffix and lemma lessons demonstrate one English ending and a four-entry dictionary. They deliberately expose errors, including damage to “spring”. They cannot infer sentence meaning.

[Phone](docs/m4-375.png) · [Tablet](docs/m4-820.png) · [Desktop](docs/m4-1440.png)

## Pattern Detective

Choose **05 · Pattern Detective**. Work from literal text through digit patterns, advertised pay, dates, technology names, reusable functions and dictionary records. Paste only fictional or authorised text. Press a numbered match to see its exact source and position. Expand Read and edit the pattern to inspect each piece.

In Salary, add “£50k” and try Include £50k. Choose Use this rule in Records to carry the active rule and source into a three-field record. Only the most recently copied rule is carried. Switch fields to check individual matches. Reset clears the copy and restores the lesson sample. Source edits and copied rules last only in the current module.

The live inspector supports a bounded subset of patterns. The Python stepper uses fixed CPython recordings. Matches are candidates. A budget can look like pay, a date can be impossible, and a technology name can have another meaning. No salary period, date order or hiring judgement is assumed.

[Phone](docs/m5-375.png) · [Tablet](docs/m5-820.png) · [Desktop](docs/m5-1440.png)

## Language Mathematics

Open **06 · Language Mathematics**. Count one word in the two reports, compare their aligned vectors, then inspect each term’s contribution to the dot product. Duplicate a report’s words to see how vector length changes while its direction stays the same. Clear a report to see the zero-length case.

In TF-IDF, select dog and add document C. B’s count of dog stays at one while its weight changes. The lab uses raw term counts and smoothed inverse document frequency. The table displays rounded values.

[Phone](docs/m6-375.png) · [Tablet](docs/m6-820.png) · [Desktop](docs/m6-1440.png)

## Document Classifier

Open **07 · Document Classifier** to label fictional space and robotics reports. In Split, find the duplicate kept out of each partition’s count. In Features, try a word seen only in evaluation and inspect why it has no column.

Open Logistic or Naive Bayes and select Orbital repair. Try changing the mixed training report’s label to Space. Compare the predictions, then open each confusion matrix cell to see the evaluated reports behind its count. In Metrics, change the positive topic or narrow the report list to explore a zero denominator.

The lab scores edited text locally on four preset fits from scikit-learn. The editable label practice stays in the session. Only the mixed example has two trained variants. Install the authoring requirements to regenerate the Python fixtures or run the complete test suite. [Testing guide](TESTING.md)

[Phone](docs/m7-375.png) · [Tablet](docs/m7-820.png) · [Desktop](docs/m7-1440.png)

## Entity Explorer

Open **08 · Entity Explorer** and compare how spaCy breaks a contraction into tokens. In Word roles, compare “book” in two sentences. In Relationships, follow the selected word to its head. Choosing a recorded sentence also loads its Python steps.

In Names and Offsets, select a span and use its half-open range to recover the source text. In Review, compare the model with an authored reference for a missing name, wrong type, boundary error or extra prediction. The browser uses recorded spaCy results. The Tokens lesson also has an editable whitespace comparison.

The course uses spaCy 3.8.11 with the English pipeline en_core_web_sm 3.8.0. To reproduce the annotation locally, install the authoring requirements and run Python from the repo.

```sh
python -c 'from entity_model import annotations; print(annotations("NASA tested a rover in London."))'
```

[Phone](docs/m8-375.png) · [Tablet](docs/m8-820.png) · [Desktop](docs/m8-1440.png)

## Meaning Laboratory

Open **09 · Meaning Laboratory** and inspect coordinates from a recorded sentence vector. Compare the telescope query with an observatory paraphrase and a museum sentence. Switch between embedding and word-count rankings to see why the leaders differ. In Failure, check how the model ranks a denial of the dog chase.

The browser computes scores from bundled MiniLM vectors and supports editable word-count experiments. The optional Python authoring setup regenerates the recorded embeddings. [Model and regeneration instructions](TESTING.md)

[Phone](docs/m9-375.png) · [Tablet](docs/m9-820.png) · [Desktop](docs/m9-1440.png)

## Transformer Explorer

Open **10 · Transformer Explorer**. Start with the subwords in “robodog” and look up their token IDs. Compare the input and final states of “bank” in two contexts. In Attention, choose a layer, head and token pair. In Probabilities, change one recorded logit and watch the distribution re-normalise.

The browser uses recorded output from a small pretrained BERT masked-language model. The Intervention lesson compares two recorded runs of the same prompt, with one attention head removed for the second run. [Optional authoring setup](TESTING.md)

[Phone](docs/m10-375.png) · [Tablet](docs/m10-820.png) · [Desktop](docs/m10-1440.png)

## Document Intelligence Workspace

Open **Document Workspace** and choose **Load fictional adverts**. Select a salary, location or technology finding to highlight the words that triggered it. Compare two adverts for shared technologies and word-count similarity. In **Skills**, inspect how many times a name appears and how many documents mention it. A mention may be a preference, an example or an exclusion. Check the source before relying on it.

Paste fictional or authorised text or import a UTF-8 TXT, CSV or JSON file. Use CSV columns named `title` and `text`, or JSON objects with those string fields in an array or a `documents` array. Import TXT and CSV files up to 256 KiB and JSON files up to 8 MiB. The library holds up to 12 documents of 12,000 UTF-16 units each. The fixed rules look for explicit pay and location cues and a list of technology names. Formats outside those rules may be missed. An equipment budget does not qualify as advertised pay.

Saved documents stay in this browser. Export JSON to retain the original documents and their evidence. Export CSV to work with findings and source ranges in a spreadsheet. The learning progress backup is separate. PDF and DOCX import are deferred.

Choose **Open Python lessons** to replay four small CPython examples covering CSV, JSON, source slices and spreadsheet-safe export.

[Phone](docs/m11-375.png) · [Tablet](docs/m11-820.png) · [Desktop](docs/m11-1440.png)

## Independent Engineering Academy

Open **Challenges → Independent exercises**. Choose **Word frequencies** or **Source evidence** and start at any stage. In Debug, run the supplied function and compare its returned value with the expected value. Implement starts with an empty editor. Transfer asks you to reuse the technique in a different setting. Checks include additional cases, such as repeated matches, Unicode and empty input.

Select **Enable Python** to load about 13 MiB of CPython through Pyodide from this app's origin. Choose **Save Python for offline use** to keep a separate copy for future sessions. The regular lessons work without this download. The editor supports a defined Python subset for the course. Imports and access to the browser, files or network are unavailable to learner code.

Opening a hint or worked solution marks future attempts on that exercise as assisted. Learning Progress keeps failed and successful attempts without storing source code. Settings exports version 2 progress and imports both version 1 and version 2 backups. These local records describe performance on Babel's checks.

[Phone](docs/m12-375.png) · [Tablet](docs/m12-820.png) · [Desktop](docs/m12-1440.png)
