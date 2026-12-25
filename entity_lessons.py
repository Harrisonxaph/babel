"""Generate reviewed Entity Explorer examples, gold spans and real Python traces."""
import json
from pathlib import Path

from spacy.language import Language
from spacy.tokens import Doc, Span, Token

from entity_model import annotations, provenance
from lesson_trace import record_script


# Reference labels describe the intended fictional readings, independently of spaCy.
# A third tuple item disambiguates repeated surface names by occurrence, from zero.
SAMPLES = [
    [
        ("Contraction", "Indie can't catch it.", 1, [], "SpaCy separates the contraction into ca and n't. The source stays intact."),
        ("Full form", "Indie can catch it.", 1, [], "Compare what spaCy does with a full verb form and the final full stop."),
    ],
    [
        ("Booking a flight", "They book flights.", 1, [], "Book describes an action here."),
        ("Reading a book", "Read the book.", 2, [], "Book names a thing here."),
    ],
    [
        ("I saw the rover", "I saw the rover with a telescope.", 4, [], "The telescope could be my instrument or part of the rover’s equipment. The parser chooses one attachment."),
        ("I used a telescope", "I used a telescope to see the rover.", 3, [], "This wording makes the telescope the thing I used. Inspect its head and compare the relation."),
    ],
    [
        ("Person and city", "Ada Lovelace visited New York on Monday.", 0,
         [("Ada Lovelace", "PERSON"), ("New York", "GPE"), ("Monday", "DATE")], "One span can cover more than one token."),
        ("Agency and city", "NASA tested a rover in London on Friday.", 0,
         [("NASA", "ORG"), ("London", "GPE"), ("Friday", "DATE")], "Compare the organisation, place and date."),
    ],
    [
        ("Rocket prefix", "🚀 Ada Lovelace reported from New York City.", 0,
         [("Ada Lovelace", "PERSON"), ("New York City", "GPE")], "The rocket takes one Python code point. The space after it takes another."),
        ("Moon prefix", "🌕 Paris welcomed Ada Lovelace.", 1,
         [("Paris", "GPE"), ("Ada Lovelace", "PERSON")], "Look at where Paris starts. The model also labelled the emoji as a place in this recording."),
    ],
    [
        ("Jordan the engineer", "Jordan checked the rover.", 0,
         [("Jordan", "PERSON")], "In this fictional report Jordan is the engineer."),
        ("Jordan the country", "The rover prototype was tested in Jordan.", 0,
         [("Jordan", "GPE")], "In this report Jordan is the country. Compare the label for the same spelling."),
    ],
    [
        ("A missed name", "Director Neral Voss visited the city of Qevrath on Monday.", 0,
         [("Neral Voss", "PERSON"), ("Qevrath", "GPE"), ("Monday", "DATE")], "Neral Voss is a person and Qevrath is a fictional city in this example."),
        ("Same word, wrong type", "May will travel in May.", 0,
         [("May", "PERSON", 0), ("May", "DATE", 1)], "The first May is a traveller. The second is the month."),
        ("The building’s name", "The rover left New York City Hall for Paris.", 0,
         [("New York City Hall", "FAC"), ("Paris", "GPE")], "The whole building name refers to a facility in this report."),
        ("An extra prediction", "🌕 Paris welcomed Ada Lovelace.", 0,
         [("Paris", "GPE"), ("Ada Lovelace", "PERSON")], "The opening emoji decorates the report. It does not name a place."),
    ],
]

PROMPTS = [
    "Use Full form. What text prints for the selected token?",
    "Use Reading a book. What part-of-speech code prints?",
    "Use I used a telescope. What list prints? Use straight single quotes and one space after the comma.",
    "Use Agency and city. What entity label prints?",
    "Use Moon prefix with Paris selected in the example code. What source substring prints?",
    "Use Jordan the country. What list of labels prints? Use straight single quotes.",
    "Use Same word, wrong type. What prediction count prints?",
]


def references(text, entries):
    result = []
    for name, label, *occurrences in entries:
        start = -1
        for _ in range((occurrences[0] if occurrences else 0) + 1):
            start = text.index(name, start + 1)
        result.append(dict(text=name, label=label, start=start, end=start + len(name)))
    return sorted(result, key=lambda span: span["start"])


def program(stage, sample):
    _, text, focus, _, _ = sample
    code = [
        ("from entity_model import get_pipeline", "Import the course function. It loads the pinned English spaCy pipeline."),
        ("nlp = get_pipeline()", "Call get_pipeline and store the returned Language object. It holds the tokenizer and trained components."),
        ("text = " + json.dumps(text, ensure_ascii=False), "Store the quoted original. The annotations will refer to positions in this string."),
        ("doc = nlp(text)", "Call the pipeline with text. It tokenizes the source and adds linguistic labels. Save the annotated document as doc."),
    ]
    if stage <= 2:
        code.append((f"token = doc[{focus}]", f"Square brackets read token {focus}. Positions count from zero. A token carries its text and annotations."))
        if stage == 0:
            code.append(("result = token.text", "The dot reads the token’s text attribute. Unlike a method call, an attribute needs no parentheses."))
        elif stage == 1:
            code.append(("result = token.pos_", "Read pos_ for the written part-of-speech code. It describes the role the model assigned to this token in this sentence."))
        else:
            code.append(("result = [token.dep_, token.head.text]", "Build a list with two items. dep_ gives the relation label. head points to the governing token. A second dot reads that token’s spelling."))
    elif stage <= 4:
        code.append((f"entity = doc.ents[{focus}]", "The ents attribute contains the model’s entity spans. Square brackets select one of them by position."))
        if stage == 3:
            code.append(("result = entity.label_", "Read label_ for the predicted entity type in words or letters. This is an attribute, so no parentheses are needed."))
        else:
            code.extend([
                ("start = entity.start_char", "Read the index of the first character in the source. Python counts Unicode code points."),
                ("stop = entity.end_char", "Read the position immediately after the span. The stop position itself is excluded."),
                ("result = text[start:stop]", "The colon makes a slice. Copy the source from start up to, but excluding, stop."),
            ])
    elif stage == 5:
        code.extend([
            ("result = []", "Start an empty list of model labels."),
            ("for entity in doc.ents:", "Visit each predicted span in source order. The colon opens a block."),
            ("    result.append(entity.label_)", "Four spaces indent the loop body. Read the current label and append it to the list."),
        ])
    else:
        code.append(("result = len(doc.ents)", "Count predicted spans and save the number. A count alone cannot tell whether their labels and boundaries agree with a reference."))
    code.append(("print(result)", "Pass result to print so you can inspect the extracted value."))
    lines, notes = zip(*code)
    return list(lines), list(notes)


def encode(value):
    if isinstance(value, Language):
        return {"components": value.pipe_names}
    if isinstance(value, Doc):
        return {"text": value.text, "tokens": len(value), "entities": len(value.ents)}
    if isinstance(value, Token):
        return {"text": value.text, "index": value.i, "pos": value.pos_, "relation": value.dep_, "head": value.head.text}
    if isinstance(value, Span):
        return {"text": value.text, "label": value.label_, "start": value.start_char, "end": value.end_char}
    return value


def build_entity_lessons():
    lessons = []
    for stage, samples in enumerate(SAMPLES):
        examples, answers, questions, outputs = [], [], [], []
        for title, text, focus, expected, context in samples:
            lines, notes = program(stage, (title, text, focus, expected, context))
            steps = record_script(lines, notes, "", encode_value=encode)
            output = steps[-1]["output"].rstrip("\n")
            question = lines.copy()
            answer = lines[-2].strip()
            question[-2] = lines[-2].replace(answer, "___", 1)
            answers.append(answer)
            questions.append("\n".join(question))
            outputs.append(output)
            examples.append(dict(title=title, text=text, focus=focus, context=context,
                                 expected=references(text, expected), lines=lines, steps=steps,
                                 **annotations(text)))
        lessons.append(dict(examples=examples, answers=answers[:2], questions=questions[:2],
                            prompt=PROMPTS[stage], prediction=outputs[1]))
    return dict(provenance=provenance(), lessons=lessons)


def write_entity_lessons():
    Path("entity_fixtures.json").write_text(json.dumps(build_entity_lessons(), ensure_ascii=False, indent=2) + "\n")
