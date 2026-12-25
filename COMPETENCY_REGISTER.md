# Competency register v2

Each event contains a zero-based lesson index, evidence kind, success flag and timestamp in milliseconds since the Unix epoch. Attempts append, including retries. No raw submissions. Imports are user-editable and carry no credential value.

Python skill tracks cover string literals and naming, length, lowercase, uppercase, trimming, replacement and immutability. Printing and reading assignment recur across these tracks. AI engineering currently records only a learner-reported comparison of isolated text pieces, separately from Python. Statistical and model competencies start later.

|Level|Meaning and evidence policy|
|---|---|
|0 Unfamiliar|No checked work. Viewed records access only.|
|1 Recognition|Guided recording reached its final line or an assisted answer matched. A proxy for exposure.|
|2 Understanding|Reserve for an evaluated explanation. Self-report is separate.|
|3 Prediction|An unrevealed output matched the CPython sample.|
|4 Application|A blank implementation or near-transfer line matched a tested form.|
|5 Diagnosis|A supplied broken line was corrected in the constrained exercise.|
|6 Independent implementation|A blank-editor Academy function passed the public and additional cases without opening task help.|
|7 Transfer|An Academy function passed the cases for a new application without opening task help.|

The display takes the highest observed activity per track. This does not prove earlier levels or unaided work. Reveal flags apply to the current prompt. Template answers can be memorised. Multiple choice is unused and must remain a separate recognition signal if added. Never equate self-report or a score with independent validation.

M2 appends IDs 7–12 for split and list construction, first-item indexing, negative indexing, slicing, joining and punctuation handling. The same evidence policy applies. Comparing segmentation rules records an AI observation only. A constrained assignment in Tokens is Python evidence. Existing IDs and v1 backups remain valid.

M3 appends IDs 13–18 for iteration, conditional branching, dictionary updates, manual word frequencies, Counter construction and frequency sorting. Blank-line responses and renamed satellite variants remain constrained. A self-reported frequency comparison is a separate AI observation. Older v1 backups import without remapping.

M4 appends IDs 19–25 for functions and return, parameters, Unicode NFC, punctuation, stop words, suffix stripping and lookup lemmatisation. IDs 19 and 20 use two-line implementation, repair and transfer. The built-in indentation control helps enter whitespace. Matching a constrained function remains application evidence. The comparison button records a separate learner-reported AI observation about cleaning. The original event schema and all earlier lesson IDs remain unchanged.

M5 appends IDs 26–32 for literal searches, digit ranges and repetition, money patterns, date patterns, technology alternatives, reusable extraction and dictionary records. Predictions use CPython output. Constrained coding exercises use the same evidence scale. A pattern evidence check is a separate self-reported AI observation. It never certifies extraction quality. Version 1 backups keep their original IDs.

M6 appends IDs 33–39 for term counts, bag-of-words vectors, document-term matrices, dot products, vector lengths, cosine and TF-IDF. Numerical comparisons are learner-reported AI observations. Exact output predictions and line completion use the existing evidence categories and version 1 backups.

M7 appends IDs 40–46 for label alignment, splitting, train-only features, logistic regression, multinomial Naive Bayes, confusion counts and precision/recall. Labelling choices are ephemeral practice. Evidence checks are self-reported AI observations. The Python register still distinguishes predictions, repairs and implementation, and progress backups retain version 1.

M8 appends IDs 47–53 for token attributes, parts of speech, dependency links, entity labels, source offsets, contextual ambiguity and entity review. Selecting and inspecting spans is guided work. The evidence button records a self-reported AI observation. Prediction and constrained Python practice retain their previous evidence categories.

M9 appends IDs 54–60 for encoding, coordinate inspection, embedding cosine, lexical comparison, ranking, diagnosing model errors and handling undefined scores. Similarity comparisons are self-reported AI observations. The regular evidence categories still cover predictions and constrained Python practice.

M10 appends IDs 61–67 for subword tokenisation, vocabulary IDs, contextual states, attention rows, logits, full probability distributions and intervention. Inspecting a model output records a self-reported AI observation. Prediction, repair and coding checks use the existing evidence categories.

M11 appends IDs 68–71 for CSV field lookup, JSON parsing, source slicing and spreadsheet text protection. Prediction, repair and constrained implementation use the existing evidence policy. Saving, comparing and exporting documents grants no competency credit. Workspace data is excluded from version 1 progress backups.

M12 stores a separate Academy history with stable exercise IDs. Debug passes count as tested diagnosis. Implement and Transfer passes may reach levels 6 and 7 for the specific exercises. Completion exercises start as assisted. Opening a task hint or solution makes later attempts on that task assisted, including after a reload or backup import. It does not change the category of earlier work. Failed checks and opened help remain in the history. Infrastructure failures and cancelled checks confer no evidence.

The additional cases are hidden in the normal interface and inspectable in the static app bundle. A pass demonstrates what the submitted function did on these cases. Babel cannot verify the learner's external assistance. The new evidence belongs to the Academy track and does not promote a lesson's constrained practice record or an AI observation.

Version 2 backups include the last Academy exercise, resume preference and event metadata. Version 1 backups retain the original lesson IDs and all their event kinds on import. No submissions, assessment inputs or answers are saved in progress.
