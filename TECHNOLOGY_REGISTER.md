# Technology register

Mode refers to the learner’s device. Working examples through M12 include Python, scikit-learn, spaCy, Sentence Transformers, Hugging Face Transformers and PyTorch. The browser uses recorded model outputs where indicated.

|Technology and mode|Purpose and data path|Comparison and limitation|
|---|---|---|
|Python 3.12 · authoring and recorded playback|General programming language. Assign text to names. len maps a string to an integer. print sends values to output and returns None.|Reproducible scripts explain operations a manual edit would hide. Playback has fixed inputs.|
|Python str · recorded|Built-in text tools. lower and upper change case, strip removes outer whitespace, replace swaps literal matches. Strings go in and string values come back.|Faster to express than manual character handling. Cannot understand meaning. M2 adds split from string to list and join from strings to string.|
|JavaScript · live|Browser operations transform edited strings into a number or string immediately.|No Python download. Unicode versions may differ. Fixed previews only.|
|Intl.Segmenter · live when supported|The browser uses English word boundaries to turn a string into segments. The comparison hides whitespace.|Separates more punctuation than the explicit ! rule. Can divide names and varies by locale and browser. No trained model runs.|
|collections.Counter · recorded|Standard-library counter turns items into a mapping from item to count.|Replaces a manual counting loop. most_common returns ranked pairs with first-seen ties. Counts depend on token quality and ignore meaning.|
|unicodedata.normalize · recorded, String.normalize · live|Convert a Unicode string to NFC and inspect its code points. Canonically equivalent spellings can become identical.|Keeps accents and does not correct spelling. Browser and Python Unicode versions can differ.|
|Python functions and lexical rules · recorded, TypeScript · live|Functions receive strings and return new strings. Split, filter, remove a suffix or look up a form in a dictionary, then join.|More inspectable than a model. One ending, four base forms and small literal lists leave many errors. No NLTK corpus or model is installed.|
|re · CPython recordings and reference checks|findall takes a pattern and text and returns a list of matching strings for these patterns. finditer supplies reference offsets during authoring.|More flexible than literal search. The live TypeScript scanner supports a fixed-width subset. Shape alone cannot establish meaning.|
|Python math · recorded, JavaScript Math · live|sqrt computes vector length from squared counts. log computes the natural logarithm for smoothed IDF. Arithmetic combines them with the count matrix.|Tiny calculations expose individual contributions. Rounded display can hide small differences. Counts omit word order. Cosine is undefined at zero length.|
|Pandas · planned|Table library turns records into DataFrames and text columns into derived columns.|Convenient over row loops. Memory and missing values need explicit handling.|
|NumPy · planned|Numerical arrays turn sequences into vectors and array arithmetic into scores.|More compact than nested loops. Requires compatible shapes and numeric precision.|
|scikit-learn 1.8 · fitted at authoring, browser scoring|CountVectorizer fits a vocabulary to training text. Pipelines learn LogisticRegression or MultinomialNB parameters from counts and topic labels. The exported coefficients score text locally.|Shows supervised learning beyond fixed patterns. Duplicate leakage, small corpora and ambiguity limit evaluation. Model probabilities are uncalibrated on these examples.|
|NLTK · planned|Traditional NLP toolkit converts text to tokens or words to stems using rules and optional resources.|Richer than splitting spaces. Language-specific rules can remove useful endings.|
|spaCy 3.8.11 · recorded|The English en_core_web_sm 3.8.0 pipeline turns a string into a Doc with tokens, word roles, heads and named spans.|Adds context to literal matching. Ambiguity, unfamiliar names and domain shifts cause errors. The browser displays recorded predictions.|
|Sentence Transformers 5.1.2 · recorded CPU inference|all-MiniLM-L6-v2 turns a lightweight sentence example into a 384-coordinate embedding. Browser cosine compares recorded unit vectors.|Can match paraphrases with low word overlap. Negation, order reversals and other changes in meaning can still receive high scores. Individual coordinates have no assigned topics.|
|Hugging Face Transformers 4.57.3 · recorded authoring|BertTokenizerFast produces WordPiece strings, IDs and offsets. BertForMaskedLM uses the IDs to produce hidden states, attention tensors and logits over vocabulary at each position.|Shows per-token information beyond a sentence vector. The masked model scores a blank with surrounding context. Its guesses can be wrong.|
|PyTorch 2.8.0 · recorded CPU authoring|Runs the pretrained BERT tensors, returns attention and hidden states, and applies softmax along the vocabulary axis. A head mask enables a controlled second run.|Exposes the actual tensor shapes and numerical distribution. The browser examines recordings and recomputes the probability experiment in TypeScript.|
|Python csv and json · recorded|DictReader reads a header and yields a dictionary for each CSV row. json.loads decodes structured text into Python lists, dictionaries and scalar values.|CSV quoting keeps commas and line breaks inside fields. JSON names fields directly and can nest records. Either format still needs checks for expected fields and size.|
|TypeScript and IndexedDB · live|Built-in browser tools decode and parse local files. Fixed extraction rules return values and source ranges. IndexedDB stores validated document records within the browser origin.|Fixed rules are inspectable and can miss varied wording or confuse ambiguous technology names. IndexedDB supports transactions and works offline. Browser storage can be cleared or evicted.|
|Pyodide 0.27.7 · optional live CPython 3.12.7|Runs a short course function with fixed test inputs in a dedicated Web Worker. Python parses the function, executes supported code and returns checked values or bounded errors.|Can validate different Python solutions on cases. The initial runtime costs bandwidth and memory, and the editor intentionally supports a restricted set of Python statements and methods. Recorded lessons remain available without the runtime.|

Before adding a model, record exact revision, licence, compressed and installed sizes, peak memory, target hardware, supported engine, consent, offline fallback and deletion procedure.

### M7 authoring footprint

The repository’s MIT licence covers the original fictional examples and authored fixtures. scikit-learn uses BSD-3-Clause. NumPy, SciPy, joblib and threadpoolctl are authoring dependencies with BSD-style licences. Their pinned versions are in requirements-authoring.txt. Together these installed packages occupied about 244 MiB in the tested Linux environment. A regular Python 3.12 machine with compatible wheels can regenerate the four tiny fits on CPU. No pretrained component, network inference or GPU is needed. The model fixture is about 21 kB before bundling, including the corpus and reference results.

### M8 authoring footprint

spaCy 3.8.11 and en_core_web_sm 3.8.0 have MIT licences. The model wheel download is 12.8 MB. Installed model files occupied about 14.5 MiB and the spaCy distribution about 117 MiB in the tested Linux environment, excluding spaCy’s dependencies. A Python process that imported the pipeline and annotated one short sentence peaked at roughly 132 MiB RSS on Linux. Fixture generation runs on CPU with Python 3.12. The deployed browser bundle contains static annotations and traces. The weights and authoring libraries stay on the authoring machine. [Model card](https://spacy.io/models/en#en_core_web_sm)

### M9 model

The authoring workflow uses all-MiniLM-L6-v2 at revision `1110a243fdf4706b3f48f1d95db1a4f5529b4d41`. Model licence is Apache-2.0. The safetensors checkpoint is 90,868,376 bytes, or about 86.7 MiB. The required tokenizer and configuration files add less than 1 MiB. The measured Linux CPU wheel for PyTorch 2.8.0 was about 184 MB before installation. Install the optional authoring packages only to regenerate the M9 fixture.

Inference was run on Linux with Python 3.12 and one CPU thread. The pipeline accepts up to 256 input wordpiece tokens and exports 384 unit-length values. The browser bundle has about 89 kB of source fixture data before compression. Device inference, weights, and Python are outside the browser path. [Model card](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2/tree/1110a243fdf4706b3f48f1d95db1a4f5529b4d41)

### M10 model

The authoring workflow uses google/bert_uncased_L-2_H-128_A-2 at revision `30b0a37ccaaa32f332884b96992754e246e48c5f`. The licence is Apache-2.0. The safetensors weight file is 17,739,144 bytes (about 16.9 MiB). The vocabulary and configuration add about 232 kB. This is the two-layer English uncased model with two heads per layer and a hidden size of 128. PyTorch’s tested Linux CPU wheel is about 184 MB. The explicit authoring run uses Python 3.12 on CPU with one PyTorch thread. The browser bundles neither the Python runtime nor the checkpoint. [Model card and checkpoint](https://huggingface.co/google/bert_uncased_L-2_H-128_A-2/tree/30b0a37ccaaa32f332884b96992754e246e48c5f)

A short local authoring run that loaded the checkpoint and recorded the eight-token Rover landing prompt peaked at roughly 404 MiB process RSS on the tested Linux environment. This includes the Python libraries, model and output tensors.

### M12 browser Python

The five self-hosted files total 13,848,106 bytes (about 13.2 MiB) before HTTP content encoding. The version-pinned distribution is staged from the npm package. Pyodide is MPL-2.0 and includes CPython. Test cases use only the included standard library. Pyodide has optional package support, but the Academy exposes no installer and permits no imports in submissions. The core app has no runtime download.

The Python engine starts in a module worker on browsers with WebAssembly support and can be stopped with worker termination. Cache Storage keeps the optional download separately when the learner asks. CPython's interpreter and WebAssembly heap require memory in addition to the files. Startup and offline operation are verified in Chromium and WebKit on Linux. Peak memory and startup performance on physical iPhones and installed iOS Safari are still unmeasured. [Pyodide source](https://github.com/pyodide/pyodide/tree/0.27.7) · [Pyodide licence](public/licenses/Pyodide.txt) · [CPython licence](public/licenses/CPython.txt)

### M13 distribution inventory

Vite generates a browser bundle notice for the packages included in the build. The pinned release candidate contains React, React DOM and Scheduler under MIT, plus Lucide under ISC with its included Feather notices. Settings links to these notices, Babel's MIT text, and the separate Pyodide and CPython notices. Python authoring and model-download libraries remain outside the browser build. [Release qualification](RELEASE_QUALIFICATION.md)
