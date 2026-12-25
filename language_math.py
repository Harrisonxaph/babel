"""Record the small, trusted Python examples for Language Mathematics."""
import json
from pathlib import Path

from lesson_trace import record_script

IMPORT_SQRT = ("from math import sqrt", "Import sqrt from Python’s standard math library. It returns the non-negative square root.")
PRINT = ("print(result)", "Pass result to print. Its contents appear in the output.")
ROUND = ("print(round(result, 3))", "round takes the value and the number of decimal places. Print the rounded result for reading. The stored value still has its original precision.")

# Worked program, replacement lines used in prediction, transfer program edits,
# missing line index, and a plain-language description of the prediction input.
EXAMPLES = [
    ([
        ('text = "moon moon rover"', "Assign a quoted message to text."),
        ("words = text.split()", "Call split with no inputs to break the message at whitespace. Store the resulting list."),
        ('result = words.count("moon")', "The dot selects the list method count. Pass the quoted word moon. Count its exact occurrences and assign the integer to result."),
        PRINT,
    ], {0: 'text = "moon Moon rover"'}, {0: 'text = "dog dog rover"', 2: 'result = words.count("dog")'}, 2,
        'Replace the source with “moon Moon rover”. What number prints?'),
    ([
        ('words = "moon moon rover".split()', "Call split on the quoted string to make a list."),
        ('vocab = ["moon", "rover", "dog"]', "Square brackets create an ordered list of vocabulary terms. Commas separate them. This shared list includes dog even though it is absent from this message."),
        ("result = []", "Start the count vector as an empty list. A vector is an ordered list of numbers."),
        ("for term in vocab:", "Visit each vocabulary term in order. Indent the next line to repeat it for every term."),
        ("    result.append(words.count(term))", "Count the current term. Pass the returned number to append, which adds it to the end of result in place."),
        PRINT,
    ], {0: 'words = "dog dog moon".split()'}, {0: 'words = "go go stop".split()', 1: 'vocab = ["stop", "go", "turn"]'}, 4,
        'Use “dog dog moon” and keep the vocabulary order moon, rover, dog. What list prints?'),
    ([
        ('docs = ["moon moon rover", "moon rover dog"]', "Assign a list with two strings. Each string is a document."),
        ('vocab = ["moon", "rover", "dog"]', "Use one ordered vocabulary for both rows."),
        ("result = []", "Start with an empty list of rows."),
        ("for doc in docs:", "Visit one document at a time. Four spaces mark this loop’s body."),
        ("    words = doc.split()", "Break the current document at whitespace."),
        ("    row = []", "Make a fresh row for this document. Reusing the old list would mix their counts."),
        ("    for term in vocab:", "Run an inner loop through the vocabulary. Its body goes eight spaces in."),
        ("        row.append(words.count(term))", "Count the current term and append the number to this row."),
        ("    result.append(row)", "At four spaces this runs once per document, after its inner loop. Append the finished row."),
        PRINT,
    ], {0: 'docs = ["dog dog", "rover"]'}, {0: 'docs = ["stop go", "go go"]', 1: 'vocab = ["go", "stop"]'}, 8,
        'Use “dog dog” for A and “rover” for B. Keep the columns moon, rover, dog. What nested list prints?'),
    ([
        ("a = [2, 1, 0]", "Use the count vector for document A."),
        ("b = [1, 1, 1]", "Use the count vector for document B in the same column order."),
        ("result = 0", "Start the running sum at zero."),
        ("for left, right in zip(a, b):", "zip pairs items at the same positions. The comma lets two names receive the two values. Because zip stops at the shorter list, make sure both vectors use the same vocabulary."),
        ("    result = result + left * right", "The asterisk multiplies the paired counts first. Add the product to the running sum and store it back under result."),
        PRINT,
    ], {1: "b = [0, 1, 3]"}, {0: "a = [1, 4]", 1: "b = [0, 2]"}, 4,
        'Keep A as [2, 1, 0] and change B to [0, 1, 3]. What total prints?'),
    ([
        IMPORT_SQRT,
        ("a = [2, 1, 0]", "Use document A’s counts in vocabulary order."),
        ("squares = 0", "Start the sum at zero."),
        ("for count in a:", "Repeat for each count in A."),
        ("    squares = squares + count * count", "Multiply each count by itself, then add the square to the running sum."),
        ("result = sqrt(squares)", "Pass the sum of squares to sqrt and store the returned length."),
        ROUND,
    ], {1: "a = [3, 4, 0]"}, {1: "a = [0, 6, 8]"}, 5,
        'Use [3, 4, 0]. What prints? Python displays a whole-number float with .0.'),
    ([
        IMPORT_SQRT,
        ("dot = 3", "Reuse the dot product from the previous pair of documents."),
        ("length_a = sqrt(5)", "The counts for A have squares summing to five. Their square root is A’s length."),
        ("length_b = sqrt(3)", "The counts for B have squares summing to three. Their square root is B’s length."),
        ("result = dot / (length_a * length_b)", "Parentheses group the product of the lengths. The slash divides the dot product by that product. This example uses two nonzero lengths."),
        ROUND,
    ], {1: "dot = 0"}, {1: "dot = 5", 2: "length_a = sqrt(5)", 3: "length_b = sqrt(5)"}, 4,
        'With a dot product of 0 and both lengths still positive, what prints? Include .0.'),
    ([
        ("from math import log", "Import log, Python’s natural logarithm. It compresses the difference between large and small ratios."),
        ("tf = 1", "The term dog appears once in B. This lesson uses the raw count as term frequency."),
        ("df = 1", "Dog appears in one document. Document frequency counts documents that contain the word, ignoring repeats within one document."),
        ("documents = 2", "Both document rows count toward the corpus size."),
        ("idf = 1 + log((1 + documents) / (1 + df))", "Add one to each count before dividing, take the natural log and add one to the answer. This smoothing keeps the formula defined even when the document frequency is zero."),
        ("result = tf * idf", "Multiply the raw term count by the inverse document frequency to get this weight. A zero count still gives zero."),
        ROUND,
    ], {2: "df = 2"}, {1: "tf = 2", 3: "documents = 3"}, 5,
        'Keep the raw count at 1. If the term appears in both documents, what prints? Include .0.'),
]


def record(lines, notes):
    return record_script(lines, notes, "Python binds the inputs to the local parameters.")


def build_language_math():
    recordings = []
    for program, prediction_edits, transfer_edits, missing, prompt in EXAMPLES:
        lines, notes = map(list, zip(*program))
        prediction_lines = [prediction_edits.get(i, line) for i, line in enumerate(lines)]
        steps = record(lines, notes)
        questions, answers = [], []
        for edits in ({}, transfer_edits):
            practice = [edits.get(i, line) for i, line in enumerate(lines)]
            record(practice, notes)
            answer = practice[missing].strip()
            answers.append(answer)
            practice[missing] = practice[missing].replace(answer, "___", 1)
            questions.append("\n".join(practice))
        prediction = record(prediction_lines, notes)[-1]["output"].rstrip("\n")
        recordings.append(dict(lines=lines, steps=steps, questions=questions,
                               answers=answers, prompt=prompt, prediction=prediction))
    return recordings


def write_language_math():
    Path("language_math.json").write_text(json.dumps(build_language_math(), ensure_ascii=False, indent=2) + "\n")
