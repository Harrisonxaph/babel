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


class CleaningLab(unittest.TestCase):
    def test_recordings_and_exercises(self):
        from cleaning import build_cleaning, record, RULES, script
        data = build_cleaning()
        self.assertEqual(data, json.loads(Path("cleaning.json").read_text()))
        expected = ["Mars rover", "red alert", "Café", "C or C",
                    "robot not safe", "play runn spr sing", "dog go run home"]
        for i, lesson in enumerate(data):
            last = lesson["steps"][-1]
            self.assertEqual(last["output"], expected[i] + "\n")
            self.assertEqual(last["values"]["text"], lesson["sample"])
            self.assertEqual(record(i, "")[-1]["output"], "\n")
            for variant in (0, 1):
                restored = lesson["questions"][variant].replace("___", lesson["answers"][variant])
                self.assertEqual(restored, "\n".join(script(i, RULES[i][2 if variant else 0], variant)[0]))

    def test_return_scope(self):
        from cleaning import record
        steps = record(0, " moon ")
        self.assertEqual([s["number"] for s in steps], [1, 3, 4, 2, 4, 5])
        self.assertEqual(steps[2]["values"]["local value"], " moon ")
        self.assertNotIn("result", steps[3]["values"])
        self.assertEqual(steps[3]["values"]["returned"], "moon")
        self.assertNotIn("local value", steps[4]["values"])
        self.assertEqual(steps[4]["output"], "")
        self.assertEqual(steps[5]["output"], "moon\n")


class PatternDetective(unittest.TestCase):
    def test_scripts_and_spans(self):
        from patterns import build_patterns, script, TRANSFER, record
        data = build_patterns()
        self.assertEqual(json.loads(Path("patterns.json").read_text()), data)
        for index, lesson in enumerate(data):
            sample = lesson["sample"]
            self.assertEqual(lesson["steps"][-1]["values"]["text"], sample)
            for field, matches in lesson["matches"].items():
                for text, start, end in matches:
                    self.assertEqual(text, sample[start:end])
            for variant, source in enumerate((sample, TRANSFER[index])):
                question = lesson["questions"][variant]
                filled = question.replace("___", lesson["answers"][variant])
                self.assertEqual(filled, "\n".join(script(index, source, variant)[0]))
                self.assertEqual(record(index, source, variant)[-1]["output"].count("\n"), 1)
        self.assertEqual(data[5]["steps"][-1]["values"]["result"], [["SQL"], ["£52,000"]])
        self.assertEqual([s["values"]["returned"] for s in data[5]["steps"]
                          if "returned" in s["values"]], [["SQL"], ["£52,000"]])

    def test_raw_candidates(self):
        from patterns import record
        def fields(text):
            return record(6, text)[-1]["values"]["result"]
        self.assertEqual(fields(""), dict(amounts=[], dates=[], tools=[]))
        self.assertEqual(fields("NoSQL Pythonista XSQL SQL Python")["tools"], ["SQL", "Python"])
        self.assertEqual(fields("Budget £12,000 then £62,0000")["amounts"], ["£12,000"])
        self.assertEqual(fields("04/05/2027 and 31/02/2027")["dates"], ["04/05/2027", "31/02/2027"])


class LanguageMathematics(unittest.TestCase):
    def test_recordings_and_exercises(self):
        from language_math import build_language_math, EXAMPLES, record
        data = build_language_math()
        self.assertEqual(json.loads(Path("language_math.json").read_text()), data)
        expected = ["2", "[2, 1, 0]", "[[2, 1, 0], [1, 1, 1]]", "3", "2.236", "0.775", "1.405"]
        for index, (lesson, output) in enumerate(zip(data, expected, strict=True)):
            self.assertEqual(lesson["steps"][-1]["output"], output + "\n")
            program, _, transfer, _, _ = EXAMPLES[index]
            lines, notes = map(list, zip(*program))
            for variant, edits in enumerate(({}, transfer)):
                solution = lesson["questions"][variant].replace("___", lesson["answers"][variant]).splitlines()
                self.assertEqual(solution, [edits.get(i, line) for i, line in enumerate(lines)])
                self.assertTrue(record(solution, notes)[-1]["output"])

    def test_similarity_and_tfidf_reference(self):
        import math
        from language_math import build_language_math
        data = build_language_math()
        self.assertAlmostEqual(data[5]["steps"][-1]["values"]["result"], 3 / math.sqrt(15))
        self.assertAlmostEqual(data[6]["steps"][-1]["values"]["result"], 1 + math.log(3 / 2))
        matrix = [step["values"]["result"] for step in data[2]["steps"] if step["number"] == 9]
        self.assertEqual(matrix, [[[2, 1, 0]], [[2, 1, 0], [1, 1, 1]]])


class DocumentClassifier(unittest.TestCase):
    def test_split_isolates_copies_and_families(self):
        from classifier_data import CORPUS, split_corpus
        training, held, duplicates = split_corpus()
        self.assertEqual((len(training), len(held)), (11, 8))
        self.assertEqual(duplicates, {"T02": "T01", "E09": "E08"})
        with self.assertRaisesRegex(ValueError, "source family"):
            split_corpus(CORPUS + [("X", "different wording", "space", "moon-observer", "held")])
        with self.assertRaisesRegex(ValueError, "copy"):
            split_corpus(CORPUS + [("X", "ORBIT moon telescope!", "space", "shadow", "held")])
        with self.assertRaisesRegex(ValueError, "conflicting labels"):
            split_corpus(CORPUS + [("X", "orbit moon telescope", "robotics", "shadow", "train")])

    def test_pipelines_and_fixtures(self):
        from classifier_demo import build_models, fit_model
        from classifier_data import HELD_X, HELD_Y, LABELS
        from sklearn.metrics import confusion_matrix, precision_score, recall_score
        import numpy as np

        actual = build_models()
        fixture = json.loads(Path("classifier_models.json").read_text())
        for key in ("version", "corpus", "duplicates", "heldIds"):
            self.assertEqual(actual[key], fixture[key])
        for generated, saved in zip(actual["models"], fixture["models"], strict=True):
            for key in ("model", "scenario", "classes", "terms"):
                self.assertEqual(generated[key], saved[key])
            self.assertNotIn("spectrometer", generated["terms"])
            self.assertNotIn("zephyr", generated["terms"])
            for key in ("offsets", "weights"):
                np.testing.assert_allclose(generated[key], saved[key], rtol=1e-10, atol=1e-10)
            for fresh, stored in zip(generated["expected"], saved["expected"], strict=True):
                self.assertEqual((fresh["text"], fresh["label"]), (stored["text"], stored["label"]))
                np.testing.assert_allclose(fresh["probabilities"], stored["probabilities"], atol=1e-10)
        pipeline = fit_model("logistic", "robotics")
        predicted = pipeline.predict(HELD_X)
        self.assertEqual(confusion_matrix(HELD_Y, predicted, labels=LABELS).tolist(), [[4, 0], [1, 3]])
        self.assertEqual(precision_score(HELD_Y, predicted, pos_label="space"), 1)
        self.assertEqual(recall_score(HELD_Y, predicted, pos_label="space"), 0.75)

    def test_classifier_exercises_and_recordings(self):
        from classifier_lessons import build_classifier_lessons, record, STAGES
        data = build_classifier_lessons()
        self.assertEqual(data, json.loads(Path("classifier_lessons.json").read_text()))
        for lesson, (program, _, transfer, _, _) in zip(data, STAGES, strict=True):
            lines, notes = map(list, zip(*program))
            for variant, edits in enumerate(({}, transfer)):
                solved = lesson["questions"][variant].replace("___", lesson["answers"][variant]).splitlines()
                self.assertEqual(solved, [edits.get(i, line) for i, line in enumerate(lines)])
                self.assertTrue(record(solved, notes)[-1]["output"])
        self.assertEqual(data[6]["prediction"], "[None, 0.0]")


class EntityExplorer(unittest.TestCase):
    def test_real_recordings_and_source_ranges(self):
        from entity_lessons import build_entity_lessons, program, SAMPLES, encode
        from entity_model import annotations
        from lesson_trace import record_script

        generated = build_entity_lessons()
        self.assertEqual(generated, json.loads(Path("entity_fixtures.json").read_text()))
        self.assertEqual(generated["provenance"]["version"], "3.8.0")
        for stage, lesson in enumerate(generated["lessons"]):
            for example in lesson["examples"]:
                text = example["text"]
                for key in ("tokens", "entities", "expected"):
                    previous = 0
                    for item in example[key]:
                        start, end = item["start"], item["end"]
                        self.assertGreaterEqual(start, previous)
                        self.assertLess(start, end)
                        self.assertEqual(text[start:end], item["text"])
                        previous = end
                tokens = example["tokens"]
                roots = [index for index, t in enumerate(tokens) if t["dep"] == "ROOT"]
                sentence_roots = {tokens[root]["sentence"]: root for root in roots}
                self.assertEqual(len(sentence_roots), len(roots))
                for index in range(len(tokens)):
                    head = index
                    for _ in tokens:
                        self.assertGreaterEqual(head, 0)
                        self.assertLess(head, len(tokens))
                        if head == tokens[head]["head"]:
                            break
                        head = tokens[head]["head"]
                    self.assertEqual(head, sentence_roots[tokens[index]["sentence"]])
            for variant, (answer, question) in enumerate(zip(lesson["answers"], lesson["questions"], strict=True)):
                lines, notes = program(stage, SAMPLES[stage][variant])
                solved = question.replace("___", answer).splitlines()
                self.assertEqual(solved, lines)
                self.assertTrue(record_script(solved, notes, "", encode_value=encode)[-1]["output"])
        self.assertEqual(annotations(""), {"tokens": [], "entities": []})

    def test_context_and_review_examples(self):
        from entity_lessons import build_entity_lessons
        lessons = build_entity_lessons()["lessons"]
        self.assertEqual([case["tokens"][case["focus"]]["pos"] for case in lessons[1]["examples"]], ["VERB", "NOUN"])
        self.assertEqual([case["entities"][0]["label"] for case in lessons[5]["examples"]], ["PERSON", "GPE"])
        missing, wrong_label, wrong_bounds, extra = lessons[6]["examples"]
        self.assertNotIn("Neral Voss", [span["text"] for span in missing["entities"]])
        self.assertEqual((wrong_label["entities"][0]["label"], wrong_label["expected"][0]["label"]), ("DATE", "PERSON"))
        self.assertEqual((wrong_bounds["entities"][0]["text"], wrong_bounds["expected"][0]["text"]), ("New York City", "New York City Hall"))
        self.assertEqual(extra["entities"][0]["text"], "🌕")


class MeaningLaboratory(unittest.TestCase):
    def test_recorded_vectors_and_scores(self):
        from math import isclose
        from meaning_data import CASES
        from meaning_methods import cosine, lexical

        data = json.loads(Path("meaning_fixtures.json").read_text())
        self.assertEqual(data["provenance"]["dimensions"], 384)
        self.assertEqual(data["provenance"]["revision"], "1110a243fdf4706b3f48f1d95db1a4f5529b4d41")
        for authored, replay in zip(CASES, data["cases"], strict=True):
            self.assertEqual(authored["query"], replay["query"])
            self.assertEqual(len(replay["vector"]), 384)
            for candidate, stored in zip(authored["candidates"], replay["candidates"], strict=True):
                self.assertEqual(candidate["text"], stored["text"])
                self.assertEqual(len(stored["vector"]), 384)
                self.assertAlmostEqual(sum(value * value for value in stored["vector"]), 1.0, places=6)
                self.assertTrue(isclose(cosine(replay["vector"], stored["vector"]), stored["semantic"], abs_tol=1e-7))
                self.assertEqual(lexical(authored["query"], candidate["text"]), stored["lexical"])
        space, dog, robot = data["cases"]
        self.assertGreater(space["candidates"][0]["semantic"], space["candidates"][1]["semantic"])
        self.assertLess(space["candidates"][0]["lexical"], space["candidates"][1]["lexical"])
        self.assertGreater(dog["candidates"][1]["semantic"], dog["candidates"][0]["semantic"])
        self.assertGreater(robot["candidates"][1]["semantic"], robot["candidates"][0]["semantic"])
        self.assertIsNone(lexical("", "robot"))
        self.assertIsNone(cosine([0, 0], [1, 2]))
        with self.assertRaises(ValueError):
            cosine([1], [1, 2])

    def test_optional_cpu_regeneration(self):
        import os
        if not os.environ.get("BABEL_MEANING_MODEL_DIR"):
            self.skipTest("Set BABEL_MEANING_MODEL_DIR for the optional MiniLM regeneration check")
        from meaning_record import build_meaning
        generated = build_meaning()
        saved = json.loads(Path("meaning_fixtures.json").read_text())
        for current, stored in zip(generated["cases"], saved["cases"], strict=True):
            for a, b in zip(current["vector"], stored["vector"], strict=True):
                self.assertAlmostEqual(a, b, delta=1e-6)
            for left, right in zip(current["candidates"], stored["candidates"], strict=True):
                for a, b in zip(left["vector"], right["vector"], strict=True):
                    self.assertAlmostEqual(a, b, delta=1e-6)
                self.assertAlmostEqual(left["semantic"], right["semantic"], delta=1e-6)
        for current, stored in zip(generated["lessons"], saved["lessons"], strict=True):
            for key in ("lines", "questions", "answers", "prompt", "prediction"):
                self.assertEqual(current[key], stored[key])
            self.assertEqual(current["steps"][-1]["output"], stored["steps"][-1]["output"])


class TransformerExplorer(unittest.TestCase):
    def test_recorded_shapes_offsets_and_probabilities(self):
        from math import exp, fsum

        data = json.loads(Path("transformer_tensors.json").read_text())
        metadata = data["provenance"]
        self.assertEqual((metadata["layers"], metadata["heads"], metadata["hidden"], metadata["vocab"]),
                         (2, 2, 128, 30522))
        for case in data["cases"]:
            tokens = case["tokens"]
            count = len(tokens)
            self.assertEqual(tokens[case["mask"]]["piece"], "[MASK]")
            for token in tokens:
                if token["span"] is None:
                    self.assertIn(token["piece"], ("[CLS]", "[SEP]"))
                    continue
                start, end = token["span"]
                self.assertLess(start, end)
                source = case["text"][start:end]
                if token["piece"] != "[UNK]":
                    self.assertEqual(source.lower(), token["piece"].removeprefix("##").lower())
            for key in ("inputVectors", "finalVectors"):
                self.assertEqual([len(vector) for vector in case[key]], [metadata["hidden"]] * count)
            self.assertEqual(len(case["attention"]), metadata["layers"])
            for layer in case["attention"]:
                self.assertEqual(len(layer), metadata["heads"])
                for head in layer:
                    self.assertEqual([len(row) for row in head], [count] * count)
                    for row in head:
                        self.assertTrue(all(0 <= value <= 1 for value in row))
                        self.assertAlmostEqual(fsum(row), 1, delta=1e-6)
            distribution = case["distribution"]
            top = distribution["top"]
            weights = [exp(item["logit"]) for item in top] + [exp(distribution["otherLogSumExp"])]
            self.assertAlmostEqual(distribution["total"], 1)
            self.assertAlmostEqual(fsum(item["probability"] for item in top) + distribution["otherProbability"], 1)
            for weight, item in zip(weights[:-1], top, strict=True):
                self.assertAlmostEqual(weight / fsum(weights), item["probability"])

        river, central = data["cases"][2:4]
        self.assertEqual(river["tokens"][3]["id"], central["tokens"][3]["id"])
        self.assertEqual(river["inputVectors"][3], central["inputVectors"][3])
        self.assertNotEqual(river["finalVectors"][3], central["finalVectors"][3])
        self.assertEqual(central["distribution"]["top"][0]["token"], "september")
        self.assertEqual(data["intervention"]["distribution"]["top"][0]["token"], "december")

    def test_optional_transformer_regeneration(self):
        import os
        if not os.environ.get("BABEL_TRANSFORMER_MODEL_DIR"):
            self.skipTest("Set BABEL_TRANSFORMER_MODEL_DIR for optional BERT regeneration")
        import numpy as np
        from transformer_record import tensor_fixture, lesson_fixture

        expected = json.loads(Path("transformer_tensors.json").read_text())
        current = tensor_fixture()
        for key in ("id", "revision", "license", "vocab", "heads", "layers"):
            self.assertEqual(expected["provenance"][key], current["provenance"][key])
        for old, new in zip(expected["cases"], current["cases"], strict=True):
            self.assertEqual(old["tokens"], new["tokens"])
            for key in ("inputVectors", "finalVectors", "attention"):
                np.testing.assert_allclose(old[key], new[key], rtol=1e-5, atol=1e-5)
            for a, b in zip(old["distribution"]["top"], new["distribution"]["top"], strict=True):
                self.assertEqual(a["id"], b["id"])
                self.assertAlmostEqual(a["probability"], b["probability"], delta=1e-6)
        self.assertEqual(expected["intervention"]["distribution"]["top"][0]["id"],
                         current["intervention"]["distribution"]["top"][0]["id"])
        for old, new in zip(json.loads(Path("transformer_lessons.json").read_text()), lesson_fixture(), strict=True):
            for field in ("lines", "questions", "answers", "prediction"):
                self.assertEqual(old[field], new[field])
            self.assertEqual(old["steps"][-1]["output"], new["steps"][-1]["output"])


class DocumentWorkspace(unittest.TestCase):
    def test_recorded_document_lessons(self):
        from document_lessons import build_document_lessons, example
        from lesson_trace import record_script

        current = build_document_lessons()
        self.assertEqual(
            current,
            json.loads(Path("document_lessons.json").read_text(encoding="utf-8")),
        )
        expected = [
            ("Engineer", "Analyst"),
            ("SQL", "Docker"),
            ("SQL", "York"),
            ("'=SUM(A1:A2)", "'+123"),
        ]
        for stage, lesson in enumerate(current):
            self.assertEqual(lesson["prediction"], expected[stage][1])
            attempts = zip(lesson["questions"], lesson["answers"], strict=True)
            for alternate, (question, answer) in enumerate(attempts):
                program, _ = example(stage, alternate)
                lines, notes = map(list, zip(*program))
                solved = question.replace("___", answer).splitlines()
                self.assertEqual(solved, lines)
                result = record_script(solved, notes, "", branch_notes=False)
                self.assertEqual(result[-1]["output"], expected[stage][alternate] + "\n")
