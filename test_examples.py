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

class Intelligence(unittest.TestCase):
    def test_recorded_control_flow(self):
        from intelligence import build_intelligence
        data = build_intelligence()
        self.assertEqual(data, json.loads(Path("intelligence.json").read_text()))
        loop = data[0]["steps"]
        self.assertEqual([s["number"] for s in loop], [1, 2] + [3, 4] * 6 + [3])
        self.assertEqual(loop[-1]["output"], "go\nstop\ngo\nturn\nstop\ngo\n")
        self.assertEqual(data[1]["steps"][-1]["output"], "go\ngo\ngo\n")
        self.assertEqual(data[2]["steps"][-1]["output"], "3\n")
        updates = [s["values"]["counts"] for s in data[3]["steps"] if s["number"] == 6]
        self.assertEqual(updates[0], {"go": 1})
        self.assertEqual(updates[-1], {"go": 3, "stop": 2, "turn": 1})
        self.assertEqual(data[4]["steps"][-1]["values"]["counts"], updates[-1])
        self.assertEqual(data[5]["steps"][-1]["values"]["ranking"],
                         [["go", 3], ["stop", 2], ["turn", 1]])

    def test_empty_and_ties(self):
        from intelligence import PROGRAMS, record, SAMPLE
        for message in ("", "stop go go stop", "Go go go!"):
            def final(i):
                return record(PROGRAMS[i].replace(SAMPLE, message))[-1]["values"]
            self.assertEqual(final(3)["counts"], final(4)["counts"])
            if not message:
                self.assertNotIn("word", final(0))
                self.assertEqual(final(5)["ranking"], [])
            if message.startswith("stop"):
                self.assertEqual(final(5)["ranking"], [["stop", 2], ["go", 2]])
