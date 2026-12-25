"""Author-only CPython recordings for the Cleaning Laboratory."""
import contextlib
import io
import json
import sys
from pathlib import Path

# Sample, prediction, transfer input, script body, missing line(s) and notes.
# The first two exercises require both the header and the indented return.
RULES = [
    ("  Mars rover  ", "  Moon  ", "  signal  ", [
        ("def clean(value):", "def creates a function called clean. Parentheses name its input, value. The colon starts its body. Python saves the function now and waits for a call."),
        ("    return value.strip()", "Four spaces place this line inside clean. The dot selects strip and () calls it to trim the edges. return sends the new string back and ends this call."),
    ], 0, 2),
    ("red_alert", "go_now", "all_clear", [
        ("def clean(value, separator):", "The comma separates two parameters. These are local names for the inputs, in the order supplied by the caller. The colon begins the indented body."),
        ('    return value.replace(separator, " ")', "The dot selects replace. Its first input is the separator. The second is one quoted space. Return the changed copy to the caller."),
    ], 0, 2),
    ("Cafe\u0301", "e\u0301", "re\u0301seau", [
        ("from unicodedata import normalize", "from names a built-in Python library. import makes its normalize function available by name."),
        ("def clean(value):", "Define clean with one parameter named value. The indented line will run when called."),
        ('    return normalize("NFC", value)', "Call normalize with a quoted form name, then the text. NFC combines canonically equivalent sequences where possible. Return the normalised string."),
    ], 2, 1),
    ("C++ or C?", "go!", "ping?", [
        ("def clean(value):", "Define a function that will receive the text under the name value."),
        ('    for mark in "!?.,+":', "A loop can visit a string one character at a time. Assign each listed mark to the local name mark. The colon starts a nested block."),
        ('        value = value.replace(mark, "")', "Eight spaces put this line inside the loop and the function. Empty quotes mean no characters. Replace all copies of this mark, then reassign the local name."),
        ("    return value", "Back at four spaces, the loop has finished. Return the final local string. The caller still has the original text."),
    ], 2, 1),
    ("the robot is not safe", "the dog is fast", "the alarm is not ready", [
        ("def clean(value):", "Define a reusable filter. Its input is named value inside the function."),
        ('    stop = ["the", "is"]', "Square brackets build a list. The comma separates two exact strings to leave out. Keep not because it can reverse the meaning."),
        ("    kept = []", "Empty square brackets make an empty list to collect words."),
        ("    for word in value.split():", "Call split to separate text at whitespace. The loop gives each successive piece the local name word."),
        ("        if word not in stop:", "not in checks that this word is absent from the list. Only then does Python run the more deeply indented line."),
        ("            kept.append(word)", "The dot selects append. Parentheses pass the current word. This changes the list in place, so there is no assignment."),
        ('    return " ".join(kept)', "Outside the loop, join the kept words with one space and return that string. Extra whitespace is lost too."),
    ], 4, 1),
    ("playing running spring singing", "jumping", "scanning", [
        ("def clean(value):", "Define a tiny suffix rule for a text input. This is a deliberately limited stemmer."),
        ("    stems = []", "Make an empty list to collect the pieces left after trimming."),
        ("    for word in value.split():", "Call split and visit each whitespace-separated word in order."),
        ('        stem = word.removesuffix("ing")', "The dot selects removesuffix. Remove one exact ending if present. Otherwise keep the word. Save the returned string as stem."),
        ("        stems.append(stem)", "Append the current stem to the list in place. The loop then checks for another word."),
        ('    return " ".join(stems)', "Join the pieces with one space after the loop. A stem may have no dictionary entry."),
    ], 3, 1),
    ("dogs went running home", "mice went", "dogs returned", [
        ("def clean(value):", "Define a small lookup function. Its dictionary assumes particular meanings for a few English words."),
        ('    forms = {"dogs": "dog", "mice": "mouse", "went": "go", "running": "run"}', "Curly brackets enclose a dictionary. Each colon links an observed form to its base form. Commas separate pairs."),
        ("    lemmas = []", "Start an empty list of base forms, called lemmas."),
        ("    for word in value.split():", "Split the sentence at whitespace. Take each word in order."),
        ("        lemma = forms.get(word, word)", "The first word is the key. The second is the fallback if the key is missing. Store the returned base form or the unchanged word."),
        ("        lemmas.append(lemma)", "Append this base form to the list in place, then check for another word."),
        ('    return " ".join(lemmas)', "Join the base forms with one space. Return the resulting string to the caller."),
    ], 4, 1),
]


def script(index, sample, variant=False):
    body = RULES[index][3]
    lines, notes = map(list, zip(*body))
    if variant:
        lines = [line.replace("clean", "decode").replace("value", "packet").replace("word", "token") for line in lines]
    name = "decode" if variant else "clean"
    extra = ', "_"' if index == 1 else ""
    lines += ["text = " + json.dumps(sample, ensure_ascii=False),
              f"result = {name}(text{extra})", "print(result)"]
    notes += ["Assign the quoted original to text. Quotes show its boundaries.",
              "The call is complete. The equals sign stores the returned string under result. The local names are no longer in scope.",
              "Parentheses pass result to print. Printing displays it. The earlier return handed it back without displaying anything."]
    return lines, notes


def record(index, sample, variant=False):
    lines, notes = script(index, sample, variant)
    code = compile("\n".join(lines), "<cleaning>", "exec")
    steps, pending, output = [], {}, io.StringIO()

    def snapshot(frame, number, explanation, returned=None):
        bindings = {k: v for k, v in frame.f_globals.items() if k != "__builtins__"}
        data = {k: v for k, v in bindings.items() if not callable(v)}
        # Represent references by stable names instead of process addresses.
        for key, func in bindings.items():
            if callable(func):
                data[key] = func.__name__
        if frame.f_code is not code:
            data.update({"local " + k: v for k, v in frame.f_locals.items()})
        if returned is not None:
            data["returned"] = returned
        steps.append(dict(number=number, line=lines[number-1], note=explanation,
                          values=json.loads(json.dumps(data)), output=output.getvalue(),
                          types={k: type(bindings.get(k, v)).__name__ for k, v in data.items()},
                          display={k: repr(v) for k, v in data.items()}))

    def visit(frame, event, arg):
        if frame.f_code.co_filename != code.co_filename:
            return None
        if event == "call" and frame.f_code is not code:
            snapshot(frame, frame.f_back.f_lineno,
                     "Call the function. Python binds the inputs in order to temporary names called parameters. See the local values below. Assignment to result waits for return.")
        if event in ("line", "return"):
            previous = pending.pop(frame, None)
            if previous:
                note = notes[previous-1]
                if lines[previous-1].strip().startswith("for ") and frame.f_lineno != previous+1:
                    note = "No more items. Leave the loop and continue at the smaller indentation."
                if lines[previous-1].strip().startswith("if "):
                    note += " Keep this word." if frame.f_lineno == previous+1 else " Skip this word."
                snapshot(frame, previous, note, arg if event == "return" else None)
            if event == "line":
                pending[frame] = frame.f_lineno
        return visit

    previous_trace = sys.gettrace()
    with contextlib.redirect_stdout(output):
        try:
            sys.settrace(visit)
            exec(code, {})
        finally:
            sys.settrace(previous_trace)
    return steps


def build_cleaning():
    data = []
    for index, (sample, prompt, other, _, start, length) in enumerate(RULES):
        questions, answers = [], []
        for variant, source in enumerate([sample, other]):
            lines, _ = script(index, source, variant)
            answers.append("\n".join(lines[start:start+length]).strip())
            indent = len(lines[start]) - len(lines[start].lstrip())
            lines[start:start+length] = [" " * indent + "___"]
            questions.append("\n".join(lines))
            record(index, source, variant)
        data.append(dict(sample=sample, lines=script(index, sample)[0], steps=record(index, sample),
                         questions=questions, answers=answers, prompt=prompt,
                         prediction=record(index, prompt)[-1]["output"].rstrip("\n")))
    return data


def write_cleaning():
    Path("cleaning.json").write_text(json.dumps(build_cleaning(), ensure_ascii=False, indent=2) + "\n")
