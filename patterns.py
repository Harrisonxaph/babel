"""Fixed Pattern Detective lessons and reference matches for browser parity."""
import json
import re
from pathlib import Path

from lesson_trace import record_script

PAY = r"£[0-9]{2},[0-9]{3}\b"
DATE = r"\b[0-9]{2}/[0-9]{2}/[0-9]{4}\b"
TECH = r"\bPython\b|\bSQL\b"
FIELDS = {"amounts": PAY, "dates": DATE, "tools": TECH}
ADVERT = "Orbit Robotics · Python and SQL. Salary £48,000. Apply by 04/05/2027."
# Field name, example, prediction source, alternative pattern for transfer.
LESSONS = [
    ({"literal": "Mars"}, "Mars rover meets MarsBot.", "Mars and mars", "Indie"),
    ({"codes": "[0-9]{2}"}, "Rover 17 reports sector 42.", "Bay 07", "[0-9]{3}"),
    ({"amounts": PAY}, "Salary £48,000 to £56,000. Kit budget £12,000.", "Pay £62,000", r"£[0-9]{2}k\b"),
    ({"dates": DATE}, "Launch 04/05/2027. Backup 31/02/2027.", "Due 07/08/2028", r"\b[0-9]{4}-[0-9]{2}-[0-9]{2}\b"),
    ({"tools": TECH}, "Python, SQL and NoSQL. Try Pythonista.", "SQL or NoSQL", r"\bJava\b|\bRust\b"),
    ({"tools": TECH, "amounts": PAY}, "SQL engineer. Salary £52,000.", "Python £44,000", None),
    (FIELDS, ADVERT, "SQL", None),
]
TRANSFER = ["Indie plays fetch", "Probe 402", "Salary £54k", "Due 2028-07-21",
            "Rust or Java", "Python £65,000", "SQL role £77,000"]
NOTES = [
    "The quoted letters match in order, even inside a longer name. The equals sign stores this pattern in rule.",
    "Square brackets select one character. The dash means the range 0 through 9. Curly braces ask for exactly two successive digits.",
    "The r prefix keeps backslashes intact. Match £, two digits, a literal comma and three digits. The final backslash b checks a word boundary without consuming a character.",
    "The r prefix preserves backslashes. Backslash b checks word boundaries at both ends. Count two digits, a slash, two digits, another slash and four digits. This checks shape only.",
    "The r prefix preserves backslashes. Each backslash b checks a word boundary. The vertical bar means try the left pattern or the right one. Letter case matters.",
]
CALL = "Python pauses the caller. The first input becomes the local pattern and the second becomes the local source. The assignment finishes after return."


def script(index, text, transfer=False):
    fields, _, _, alternative = LESSONS[index]
    pairs = [
        ("from re import findall", "from names Python’s regular expression module re. import makes its findall function available for finding all non-overlapping matches."),
        ("text = " + json.dumps(text, ensure_ascii=False), "Assign the quoted source string to text. The search leaves it unchanged."),
    ]
    if index < 5:
        rule = alternative if transfer else next(iter(fields.values()))
        prefix = "r" if index >= 2 else ""
        pairs += [
            (f'rule = {prefix}"{rule}"', NOTES[index]),
            ("result = findall(rule, text)", "Parentheses call findall. The comma separates the pattern from the source. Store the matching strings in order as a list. Empty brackets mean no matches."),
        ]
        missing = 2
    elif index == 5:
        a, b = ("pattern", "source") if not transfer else ("mask", "message")
        pairs += [
            (f"def extract({a}, {b}):", "def names the function extract. The two parameters in parentheses receive a search rule and some text. A colon starts the indented body."),
            (f"    return findall({a}, {b})", "Four spaces place return inside extract. Pass the pattern first and source second. Return the matching list to the caller."),
            (f'tools = extract(r"{TECH}", text)', "Store the returned list of whole technology names in tools. The raw string keeps the word boundaries and the bar separates alternatives."),
            (f'amounts = extract(r"{PAY}", text)', "Reuse extract with the pound pattern and the same text. Store the returned amount strings separately."),
            ("result = [tools, amounts]", "Square brackets build a list. The comma separates two items, which are themselves lists of matches."),
        ]
        missing = 3
    else:
        pairs.append(("result = {}", "Empty curly brackets create a dictionary. Give each kind of match its own key so missing fields stay visible."))
        for field, rule in fields.items():
            pairs += [
                (f'rule = r"{rule}"', NOTES[{"amounts": 2, "dates": 3, "tools": 4}[field]]),
                (f'result["{field}"] = findall(rule, text)', f'Brackets select the quoted key {field}. Store the matching list under that key, even if it is empty. Previous keys remain intact.'),
            ]
        missing = 5 if transfer else 8
    pairs.append(("print(result)", "Pass result to print to display the collection. The quotes in the output show which values are strings."))
    lines, notes = zip(*pairs)
    return list(lines), list(notes), missing


def record(index, text, transfer=False):
    lines, notes, _ = script(index, text, transfer)
    return record_script(lines, notes, CALL)


def build_patterns():
    data = []
    for i, (fields, sample, prompt, _) in enumerate(LESSONS):
        answers, questions = [], []
        for variant, source in enumerate((sample, TRANSFER[i])):
            lines, _, missing = script(i, source, variant)
            answers.append(lines[missing].strip())
            lines[missing] = lines[missing].replace(answers[-1], "___")
            questions.append("\n".join(lines))
            record(i, source, variant)
        matches = {field: [[m.group(), m.start(), m.end()] for m in re.finditer(rule, sample)]
                   for field, rule in fields.items()}
        data.append(dict(sample=sample, fields=fields, matches=matches,
                         lines=script(i, sample)[0], steps=record(i, sample),
                         questions=questions, answers=answers, prompt=prompt,
                         prediction=record(i, prompt)[-1]["output"].rstrip("\n")))
    return data


def write_patterns():
    Path("patterns.json").write_text(json.dumps(build_patterns(), ensure_ascii=False, indent=2) + "\n")
