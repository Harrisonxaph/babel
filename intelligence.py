"""Build M3 recordings from complete, trusted lesson scripts only."""
import contextlib
import io
import json
import sys
from pathlib import Path

SAMPLE = "go stop go turn stop go"
START = 'text = "go stop go turn stop go"\nwords = text.split()\n'
IMPORT = "from collections import Counter\n"
COUNT = 'counts = Counter(words)\n'
PROGRAMS = [
    START + """for word in words:
    print(word)""",
    START + """for word in words:
    if word == "go":
        print(word)""",
    START + """counts = {"go": 0}
for word in words:
    if word == "go":
        counts["go"] = counts["go"] + 1
print(counts["go"])""",
    START + """counts = {}
for word in words:
    old = counts.get(word, 0)
    counts[word] = old + 1
print(counts)""",
    START + IMPORT + COUNT + 'print(counts["go"])',
    START + IMPORT + COUNT + 'ranking = counts.most_common()\nprint(ranking)',
]
# Line to practise, prediction input
TASKS = [(3, "go turn"), (4, "stop go"), (6, "go Go go"),
         (6, "go go"), (4, "turn turn"), (5, "go turn turn")]


def record(source):
    lines = source.splitlines()
    code = compile(source, "<babel>", "exec")
    output = io.StringIO()
    steps = []
    previous = None

    def visit(frame, event, arg):
        nonlocal previous
        if frame.f_code is not code:
            return None
        if event in ("line", "return"):
            # CPython emits 'line' before the next statement. Freeze the
            # preceding statement now, including any in-place dict updates.
            if previous is not None:
                values = {k: v for k, v in frame.f_locals.items()
                          if k not in ("__builtins__", "Counter")}
                steps.append(dict(number=previous, line=lines[previous - 1],
                                  values=json.loads(json.dumps(values)),
                                  types={k: type(v).__name__ for k, v in values.items()},
                                  display={k: repr(v) for k, v in values.items()},
                                  output=output.getvalue()))
            previous = frame.f_lineno
        return visit

    old_trace = sys.gettrace()
    with contextlib.redirect_stdout(output):
        try:
            sys.settrace(visit)
            exec(code, {})
        finally:
            sys.settrace(old_trace)
    return steps


def build_intelligence():
    lessons = []
    for program, (number, prompt) in zip(PROGRAMS, TASKS, strict=True):
        variant = program.replace(SAMPLE, "go scan go").replace("words", "signals").replace("word", "signal").replace("counts", "totals")
        sources = [program, variant]
        for source in sources:
            record(source)
        questions = []
        answers = []
        for source in sources:
            lines = source.splitlines()
            answers.append(lines[number - 1].strip())
            lines[number - 1] = lines[number - 1].replace(answers[-1], "___")
            questions.append("\n".join(lines))
        prediction = record(program.replace(SAMPLE, prompt))[-1]["output"].splitlines()[-1]
        lessons.append(dict(lines=program.splitlines(), steps=record(program),
                            questions=questions, answers=answers, prompt=prompt,
                            prediction=prediction))
    return lessons


def write_intelligence():
    Path("intelligence.json").write_text(json.dumps(build_intelligence(), indent=2) + "\n")
