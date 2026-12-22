"""Only author-owned programs enter exec. Never read learner input here."""
import contextlib
import io
import json
from pathlib import Path

examples = [
    ("Indie likes tennis balls", "text"),
    ("A 🚀", "len(text)"),
    ("Mars Rover", "text.lower()"),
    ("alert!", "text.upper()"),
    ("  AI lab  ", "text.strip()"),
    ("dog Dog dog", 'text.replace("dog", "bot")'),
    ("Moon", "text.lower()"),
]


def trace(index, sample, expression):
    lines = [f'text = "{sample}"']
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


prompts = ["Hi", "A B", "Ai!", "go!", "  a b  ", "Dog dog", "Sun"]


def build():
    return [dict(steps=trace(i, *example), prompt=prompts[i],
                 prediction=trace(i, prompts[i], example[1])[-1]["values"]["result"],
                 answers=[exercise(i, n) for n in ("text", "signal")])
            for i, example in enumerate(examples)]


if __name__ == "__main__":
    Path("traces.json").write_text(json.dumps(build(), ensure_ascii=False, indent=2) + "\n")
