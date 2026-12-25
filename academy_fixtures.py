"""Generate expected results from trusted course solutions using CPython."""

import json
from pathlib import Path

ROOT = Path(__file__).parent


def build_cases():
    tasks = json.loads((ROOT / "academy_tasks.json").read_text(encoding="utf-8"))
    fixtures = {}
    for task in tasks:
        scope = {}
        exec(compile(task["solution"], "<academy-reference>", "exec"), scope)
        cases = []
        for group in ["samples", "checks"]:
            for case in task[group]:
                expected = scope["solve"](*case["args"])
                cases.append({
                    **case,
                    "visible": group == "samples",
                    "expected": expected,
                    "display": repr(expected),
                })
        fixtures[task["id"]] = {"parameters": task["parameters"], "cases": cases}
    return fixtures


if __name__ == "__main__":
    (ROOT / "academy_cases.json").write_text(
        json.dumps(build_cases(), ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
