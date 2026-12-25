"""Small trusted examples for Document Workspace lessons."""
import json
from pathlib import Path

from lesson_trace import record_script

PRINT = (
    "print(result)",
    "The parentheses pass result to print. Python displays the current value.",
)
EXPORT = '''if title.startswith(("=", "+", "-", "@")):
    title = "'" + title'''


def example(stage, alternate):
    if stage == 0:
        title = "Analyst" if alternate else "Engineer"
        source = f'title,text\n{title},"Python, SQL"'
        return [
            ("from csv import DictReader", "Load Python’s CSV reader for rows with named columns."),
            ("from io import StringIO", "Import a helper that lets a string act like a text file."),
            (
                "source = " + repr(source),
                "The escape sequence backslash n represents a line break. "
                "The double quotes around Python, SQL belong to the CSV field.",
            ),
            (
                "row = next(DictReader(StringIO(source)))",
                "Read the nested calls from the inside. StringIO wraps the source as a "
                "file, DictReader reads the column names, and next fetches one row as a dictionary.",
            ),
            ('result = row["title"]', "Use the exact header name as the dictionary key."),
            PRINT,
        ], 4
    if stage == 1:
        text = "Docker" if alternate else "SQL"
        source = json.dumps({"documents": [{"title": "Example", "text": text}]})
        return [
            ("from json import loads", "Import loads to turn JSON text into Python values."),
            (
                "source = " + repr(source),
                "Hold the original JSON as a string. Its double quotes surround keys and text values.",
            ),
            (
                "report = loads(source)",
                "Parse the JSON. Curly brackets become a dictionary and square brackets become a list.",
            ),
            ('first = report["documents"][0]', "Read the documents list, then use index zero for its first item."),
            ('result = first["text"]', "Read the text key of that first document."),
            PRINT,
        ], 4
    if stage == 2:
        text = "🚀 Location: York" if alternate else "🚀 Skills: SQL"
        needle = "York" if alternate else "SQL"
        return [
            ("text = " + repr(text), "Keep the source unchanged so its coordinates stay stable."),
            ("needle = " + repr(needle), "Choose the exact wording to recover."),
            (
                "start = text.index(needle)",
                "Find the start of the substring. index would raise an error if this wording were absent.",
            ),
            (
                "end = start + len(needle)",
                "Add the number of Unicode code points to find the position just after the wording.",
            ),
            (
                "result = text[start:end]",
                "Slice from start up to the excluded end. The rocket takes one Python code point.",
            ),
            PRINT,
        ], 4
    title = "+123" if alternate else "=SUM(A1:A2)"
    return [
        ("title = " + repr(title), "This text begins with a character a spreadsheet might interpret as a formula."),
        (
            EXPORT.splitlines()[0],
            "The inner parentheses hold a tuple, a fixed group of characters separated by commas. "
            "startswith checks them against the first character. The colon starts the indented block.",
        ),
        (
            EXPORT.splitlines()[1],
            "Put an apostrophe before this title to make the spreadsheet treat it as text. "
            "The workspace also checks for leading spaces and control characters.",
        ),
        ("result = title", "Keep the final text for inspection. The workspace keeps the untouched source in JSON."),
        PRINT,
    ], 2


PROMPTS = [
    'Change the row title to Analyst. What title prints? Enter the text without quotes.',
    'Set the first text field to Docker. What prints?',
    'Use the “🚀 Location: York” example and find York. What substring prints?',
    'Change the title to +123. What exact string prints, including its first character?',
]


def build_document_lessons():
    lessons = []
    for stage, prompt in enumerate(PROMPTS):
        recordings, answers, questions, outputs = [], [], [], []
        for alternate in (False, True):
            program, missing = example(stage, alternate)
            lines, notes = map(list, zip(*program))
            steps = record_script(lines, notes, "", branch_notes=False)
            answer = lines[missing].strip()
            answers.append(answer)
            question = lines.copy()
            question[missing] = question[missing].replace(answer, "___", 1)
            questions.append("\n".join(question))
            outputs.append(steps[-1]["output"].rstrip("\n"))
            recordings.append((lines, steps))
        lines, steps = recordings[0]
        lessons.append(dict(
            lines=lines,
            steps=steps,
            answers=answers,
            questions=questions,
            prompt=prompt,
            prediction=outputs[1],
        ))
    return lessons


def write_document_lessons():
    Path("document_lessons.json").write_text(
        json.dumps(build_document_lessons(), ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
