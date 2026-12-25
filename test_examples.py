import json
import unittest
from pathlib import Path
from generate import build, trace, examples


class Course(unittest.TestCase):
    def test_recordings(self):
        data = build()
        self.assertEqual(json.loads(Path('traces.json').read_text()), data)
        for lesson, expected in zip(data, ["Indie likes tennis balls", 3, "mars rover",
                                          "ALERT!", "AI lab", "bot Dog bot", "moon",
                                          ["Indie", "found", "Mars!"], "Indie", "Mars!",
                                          ["found", "Mars!"], "Indie-found-Mars!",
                                          ["Indie", "found", "Mars", "!"]], strict=True):
            steps = lesson["steps"]
            self.assertEqual(steps[-1]["values"]["result"], expected)
            prefix = "Moon\n" if len(steps) == 5 else ""
            self.assertEqual(steps[-1]["output"], prefix + str(expected) + "\n")
            self.assertNotIn("result", steps[0]["values"])

    def test_edges(self):
        for i, source, expected in [(1, "👩‍🚀", 3), (1, "", 0), (4, "  a b ", "a b"),
                                    (5, "dog! Dog", "bot! Dog"), (3, "ß", "SS")]:
            steps = trace(i, source, examples[i][1])
            self.assertEqual(steps[-1]["values"], dict(text=source, result=expected))

    def test_lists(self):
        for i in (8, 9):
            with self.assertRaises(IndexError):
                trace(i, " ", examples[i][1])
        for i, expected in [(7, []), (10, []), (11, ""), (12, [])]:
            self.assertEqual(trace(i, " ", examples[i][1])[-1]["values"]["result"], expected)
