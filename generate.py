"""Only author-owned programs enter exec. Never read learner input here."""
import contextlib
import io
import json
from pathlib import Path

message = "Indie  found Mars!"
examples = [
    ("Indie likes tennis balls", "text"),
    ("A 🚀", "len(text)"),
    ("Mars Rover", "text.lower()"),
    ("alert!", "text.upper()"),
    ("  AI lab  ", "text.strip()"),
    ("dog Dog dog", 'text.replace("dog", "bot")'),
    ("Moon", "text.lower()"),
    (message, "text.split()"),
    (message, "words[0]"),
    (message, "words[-1]"),
    (message, "words[1:3]"),
    (message, '"-".join(words)'),
    (message, 'text.replace("!", " ! ").split()'),
]


def trace(index, sample, expression):
    lines = [f'text = "{sample}"']
    if 8 <= index <= 11:
        lines.append("words = text.split()")
    if index == 6:
        lines += [expression, "print(text)"]
    lines += ["result = " + expression, "print(result)"]
    env, output, steps = {}, io.StringIO(), []
    with contextlib.redirect_stdout(output):
        for line in lines:
            exec(line, {"__builtins__": {"len": len, "print": print}}, env)
            steps.append(dict(line=line, values=env.copy(), output=output.getvalue()))
    assert env["text"] == sample
    return steps


def exercise(index, name):
    if index >= 7:
        variable = "words" if 8 <= index <= 11 else "text"
        target = variable if name == "text" else name
        expression = examples[index][1].replace(variable, target)
        for sample in (message, "Go!  Go!", "One"):
            value = sample.split() if variable == "words" else sample
            expected = trace(index, sample, examples[index][1])[-1]["values"]["result"]
            env = {target: value}
            exec("result = " + expression, {}, env)
            assert env["result"] == expected
        return "result = " + expression
    # Enumerate a closed grammar of expressions, tested on multiple inputs.
    expressions = [name, f'"{name}"', f"len({name})", f"print({name})"]
    expressions += [f"{name}.{method}()" for method in ("lower", "upper", "strip")]
    expressions += [f'{name}.replace("dog", "bot")', f'{name}.replace("bot", "dog")']
    expected = expressions[[0, 2, 4, 5, 6, 7, 4][index]]
    answers = []
    for expr in expressions:
        for sample in ("  dog Dog dog ", "AI!", "", "Moon", "bot"):
            env = {name: sample}
            with contextlib.redirect_stdout(io.StringIO()):
                exec("result = " + expr, {}, env)
            if env["result"] != eval(expected, {name: sample}) or env[name] != sample:
                break
        else:
            answers.append("result = " + expr)
    assert len(answers) == 1
    return answers[0]


prompts = ["Hi", "A B", "Ai!", "go!", "  a b  ", "Dog dog", "Sun", "Go  now!", "AI lab", "AI lab", "A B C D", "Go now", "Go!"]


def build():
    return [dict(steps=trace(i, *example), prompt=prompts[i],
                 prediction=trace(i, prompts[i], example[1])[-1]["output"].splitlines()[-1],
                 answers=[exercise(i, n) for n in ("text", "signal")])
            for i, example in enumerate(examples)]


if __name__ == "__main__":
    from intelligence import write_intelligence
    from cleaning import write_cleaning
    from patterns import write_patterns
    from language_math import write_language_math
    from classifier_demo import write_models
    from classifier_lessons import write_classifier_lessons
    from entity_lessons import write_entity_lessons
    from document_lessons import write_document_lessons
    write_document_lessons()
    write_entity_lessons()
    write_models()
    write_classifier_lessons()
    write_language_math()
    write_patterns()
    write_cleaning()
    write_intelligence()
    Path("traces.json").write_text(json.dumps(build(), ensure_ascii=False, indent=2) + "\n")
