# Technology register

Mode refers to the learner’s device. The first nine entries have working examples through M6. Planned entries are a guide to future choices, with no model files or inference in this build.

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
|scikit-learn · planned|Feature extraction and supervised pipelines turn documents and labels into fitted estimators, then new text into predictions.|Learns beyond fixed rules. Leakage and dataset bias distort evaluation.|
|NLTK · planned|Traditional NLP toolkit converts text to tokens or words to stems using rules and optional resources.|Richer than splitting spaces. Language-specific rules can remove useful endings.|
|spaCy · planned|Linguistic pipelines convert text into annotated tokens, relationships and named spans.|Adds context to rules. Ambiguity and domain shifts produce errors.|
|Sentence Transformers · planned|Encoder maps sentences to dense vectors for semantic comparison.|Can relate different words unlike raw counts. Similarity is neither truth nor intent.|
|Hugging Face Transformers · planned|Pretrained tokenizers and models convert text into IDs then task-specific scores.|Exposes contextual model internals beyond a single sentence vector. Heavy, model-specific and fallible.|
|PyTorch · planned|Tensor engine runs neural computations over numeric arrays to produce tensors, such as logits.|Lower-level inspection than a pretrained pipeline. Requires compatible weights and sufficient memory.|

Before adding a model, record exact revision, licence, compressed and installed sizes, peak memory, target hardware, supported engine, consent, offline fallback and deletion procedure.
