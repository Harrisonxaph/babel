"""Record fixed examples after an explicit, local model setup."""
import json
from pathlib import Path

from lesson_trace import record_script
from meaning_data import CASES
from meaning_methods import cosine, lexical
from meaning_model import DIMENSIONS, get_encoder, provenance

PRINT = ("print(result)", "Pass the result to print to show it on the output line.")
IMPORT = ("from meaning_model import get_encoder", "Import the course loader. It uses the pinned model from a local folder.")
ENCODER = ("encoder = get_encoder()", "Call the loader and store the returned Sentence Transformer under encoder.")
ENCODE = ("vector = encoder.encode(text, normalize_embeddings=True).tolist()",
          "Call encode with the sentence. The named option rescales the vector to length one. tolist converts the returned array to a Python list.")
COSINE = ("from meaning_methods import cosine", "Import the course helper from Language Mathematics. It divides the dot product by the product of the lengths.")


def encoded_cases():
    encoder = get_encoder()
    cases = []
    for case in CASES:
        candidates = case["candidates"]
        query, *vectors = encoder.encode(
            [case["query"], *(candidate["text"] for candidate in candidates)],
            normalize_embeddings=True,
        ).tolist()
        entries = []
        for candidate, vector in zip(candidates, vectors, strict=True):
            entries.append(dict(candidate, vector=[round(value, 8) for value in vector],
                                semantic=cosine(query, vector),
                                lexical=lexical(case["query"], candidate["text"])))
        cases.append(dict(case, vector=[round(value, 8) for value in query], candidates=entries))
    return cases


def lesson_scripts(stage, case):
    query = case["query"]
    candidate = case["candidates"][0]["text"]
    source = ("text = " + json.dumps(query), "Store the original sentence as a Python string.")
    pair = ("candidate = " + json.dumps(candidate), "Store the comparison sentence in a second variable.")
    if stage == 0:
        return [IMPORT, ENCODER, source, ENCODE, ("result = len(vector)", "Pass the list to len. It counts the vector’s coordinates."), PRINT], 4
    if stage == 1:
        return [IMPORT, ENCODER, source, ENCODE,
                ("index = 0", "The first entry is at Python index zero."),
                ("result = round(vector[index], 3)", "Brackets read one coordinate. round with a second input of three shows it to three decimal places."), PRINT], 5
    if stage == 2:
        return [IMPORT, COSINE, ENCODER, source, pair, ENCODE,
                ("other = encoder.encode(candidate, normalize_embeddings=True).tolist()", "Encode the comparison sentence using the same model and options."),
                ("result = round(cosine(vector, other), 3)", "Compare the two directions with cosine and round the value for printing."), PRINT], 7
    if stage == 3:
        return [("from meaning_methods import lexical", "Import cosine similarity over word-count vectors. The helper folds ASCII word case, counts words, and uses shared columns."),
                source, pair, ("result = round(lexical(text, candidate), 3)", "Calculate cosine using the two word-count vectors. A term missing from either side contributes zero."), PRINT], 3
    if stage == 4:
        row = [[item["title"], round(item["semantic"], 5)] for item in case["candidates"]]
        return [("scores = " + repr(row), "Give each candidate one row with its title followed by the recorded score, rounded to five places."),
                ("def similarity(row):", "Define a function for reading a row’s sort key. Its parameter receives one title and score pair."),
                ("    return row[1]", "Indent to place the return inside the function. Index one reads the score."),
                ("ranked = sorted(scores, key=similarity, reverse=True)", "Sort using the score returned by similarity. reverse=True puts larger values first. Python keeps the original order for ties."),
                ("result = ranked[0][0]", "Read the first row, then read its first item, the title."), PRINT], 3
    if stage == 5:
        a, b = [entry["semantic"] for entry in case["candidates"][:2]]
        return [(f"first = {a:.5f}", "Store the recorded cosine of the first candidate, rounded to five places."),
                (f"second = {b:.5f}", "Store the recorded cosine of the second candidate."),
                ("result = second > first", "The greater-than sign compares the two scores and returns True or False."), PRINT], 2
    left, right = ([1, 2], [0, 0]) if case["id"] == "robot" else ([0, 0], [1, 2])
    return [COSINE,
            (f"vector = {left}", "Use a two-coordinate term-count vector for the query."),
            (f"other = {right}", "Use a two-coordinate term-count vector for the comparison."),
            ("result = cosine(vector, other)", "The helper returns None if either length is zero, since the denominator would be zero."), PRINT], 3


def snapshot(value):
    if value.__class__.__name__ == "SentenceTransformer":
        return {"dimensions": value.get_sentence_embedding_dimension()}
    if isinstance(value, list) and len(value) == DIMENSIONS:
        return {"dimensions": DIMENSIONS, "first 6": [round(number, 8) for number in value[:6]]}
    return value


def build_meaning():
    cases = encoded_cases()
    prompts = [
        "Encode the robotics query instead. How many coordinates print as the total?",
        "Read index zero of the robotics query vector. Enter the printed value.",
        "For the robotics query and its first candidate, what rounded cosine prints?",
        "Compare the robotics query and its first candidate using word counts. What rounded cosine prints?",
        "Rank the robotics candidates by their recorded cosine. What title prints?",
        "For the telescope comparison, does the second recorded score exceed the first? Enter True or False.",
        "The second vector is all zeros. What does the helper print?",
    ]
    lessons = []
    for stage, prompt in enumerate(prompts):
        base = cases[1] if stage == 5 else cases[0]
        variants = [lesson_scripts(stage, case) for case in (base, cases[0] if stage == 5 else cases[2])]
        steps, answers, questions, outcomes = [], [], [], []
        for program, missing in variants:
            lines, notes = map(list, zip(*program))
            actual = record_script(lines, notes, "", encode_value=snapshot)
            steps.append((lines, actual))
            answer = lines[missing].strip()
            answers.append(answer)
            question = lines.copy()
            question[missing] = lines[missing].replace(answer, "___", 1)
            questions.append("\n".join(question))
            outcomes.append(actual[-1]["output"].rstrip("\n"))
        lines, recording = steps[0]
        lessons.append(dict(lines=lines, steps=recording, prompt=prompt, prediction=outcomes[1],
                            questions=questions, answers=answers))
    return dict(provenance=provenance(), cases=cases, lessons=lessons)


if __name__ == "__main__":
    output = build_meaning()
    Path("meaning_fixtures.json").write_text(json.dumps(output, ensure_ascii=False, separators=(",", ":")) + "\n")
