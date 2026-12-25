import json
import unittest

from academy_fixtures import ROOT, build_cases
from academy_runner import judge


class IndependentAcademy(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tasks = json.loads((ROOT / "academy_tasks.json").read_text(encoding="utf-8"))
        cls.fixtures = build_cases()

    def evaluate(self, task, code):
        fixture = self.fixtures[task]
        return judge(code, fixture["parameters"], fixture["cases"])

    def test_fixtures_reproduce_and_exercises_require_more_than_the_sample(self):
        recorded = json.loads((ROOT / "academy_cases.json").read_text(encoding="utf-8"))
        self.assertEqual(self.fixtures, recorded)
        self.assertEqual(len(self.tasks), 8)
        for task in self.tasks:
            with self.subTest(task=task["id"]):
                passed = self.evaluate(task["id"], task["solution"])["outcomes"]
                self.assertTrue(all(outcome["pass"] for outcome in passed))
                fallback = self.fixtures[task["id"]]["cases"][0]["display"]
                hardcoded = f"def solve({', '.join(task['parameters'])}):\n    return {fallback}"
                outcomes = self.evaluate(task["id"], hardcoded)["outcomes"]
                self.assertTrue(outcomes[0]["pass"])
                self.assertTrue(any(not outcome["pass"] for outcome in outcomes))
                self.assertTrue(all("actual" not in outcome for outcome in outcomes[len(task["samples"]):]))

    def test_valid_equivalent_code_and_type_mismatch(self):
        alternate = (
            "def solve(text):\n"
            "    result = {}\n"
            "    words = text.lower().split()\n"
            "    for item in words:\n"
            "        result[item] = words.count(item)\n"
            "    return result"
        )
        self.assertTrue(all(case["pass"] for case in self.evaluate("words-implement", alternate)["outcomes"]))
        mismatch = "def solve(text, phrase):\n    return (0, 3)"
        self.assertFalse(self.evaluate("spans-implement", mismatch)["outcomes"][0]["pass"])

    def test_syntax_scope_and_resource_controls(self):
        for code in (
            "def solve(text):\n    import math\n    return {}",
            "def solve(text):\n    return open('example.txt')",
            "def solve(text):\n    return text.__class__",
            "def solve(text=''):\n    return {}",
            "def solve(text):\n    return " + "'x'" + " * 100",
            "def solve(text):\nreturn {}",
            "#" * 1600 + "\ndef solve(text):\n    return {}",
        ):
            with self.subTest(code=code[:60]):
                self.assertIn("issue", self.evaluate("words-debug", code))
        repeated = "x" * 120
        loop = f"def solve(text):\n    for a in '{repeated}':\n        for b in '{repeated}':\n            pass\n    return {{}}"
        self.assertIn("too many steps", self.evaluate("words-debug", loop)["outcomes"][0]["actual"])
        self.assertIn(
            "1,024 items",
            self.evaluate(
                "words-debug",
                f"def solve(text):\n    value = '{repeated}'\n    for ch in 'xxxxxx':\n        value = value + value\n    return {{}}",
            )["outcomes"][0]["actual"],
        )
