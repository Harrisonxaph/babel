"""Worked CPython exercises for the Document Classifier."""
import json
from pathlib import Path

from sklearn.feature_extraction.text import CountVectorizer
from sklearn.pipeline import Pipeline

from lesson_trace import record_script

PRINT = ("print(result)", "Pass result to print. Inspect the value in the output.")
TOPICS = 'labels = ["robotics", "space"]'
STAGES = [
    ([
        ('reports = ["robot motor", "moon telescope"]', "Store two fictional reports in an ordered list."),
        (TOPICS, "Store an editorial topic label for each report in the same order. Brackets and a comma build a list of strings."),
        ("position = 1", "Count from zero. Position one refers to the second report and the second label."),
        ("result = labels[position]", "Square brackets after a list read one item. Use the same position to keep a report and its label aligned."),
        PRINT,
    ], {2: "position = 0"}, {0: 'reports = ["lunar orbit", "arm controller"]', 1: 'labels = ["space", "robotics"]'}, 3,
        "If position changes to 0, what label prints? Enter just the word."),
    ([
        ('reports = ["moon", "arm", "rocket", "wheel"]', "Use four reports already arranged by partition. This miniature example has separate families and no duplicate rows."),
        ("boundary = 2", "The first two reports are for training. The next two are held out."),
        ("train = reports[:boundary]", "The colon makes a slice. A missing start means begin at zero. Stop before the boundary."),
        ("result = reports[boundary:]", "Start at the boundary. A missing stop means continue to the end. These reports belong to evaluation."),
        PRINT,
    ], {1: "boundary = 3"}, {0: 'reports = ["crater", "gripper", "probe", "sensor"]'}, 3,
        "If the boundary changes to 3, what list prints? Use Python’s single quotes."),
    ([
        ("from classifier_demo import vectorizer", "Import the course factory. It returns scikit-learn’s CountVectorizer configured to count ASCII words in lowercase."),
        ('train = ["moon moon", "robot arm"]', "Use training documents to decide the vocabulary."),
        ('held = ["moon spectrometer"]', "Save a different document for evaluation. Spectrometer appears only here."),
        ("features = vectorizer()", "Call the factory to create an unfitted vectorizer."),
        ("features.fit(train)", "Fit learns a vocabulary from training alone. The fitted object keeps its vocabulary."),
        ("counts = features.transform(held)", "Transform uses the existing columns for the held-out report. It skips unknown words. The result is a sparse matrix, which stores the nonzero counts efficiently."),
        ("result = counts.toarray().tolist()", "Convert the small matrix to an ordinary nested list for inspection. This conversion can use lots of memory on real data."),
        PRINT,
    ], {2: 'held = ["moon moon spectrometer"]'}, {2: 'held = ["arm radio"]'}, 5,
        "Transform “moon moon spectrometer” with the same fitted vocabulary. What nested list prints? Put a space after each comma."),
]


def model_stage(kind):
    classifier = "LogisticRegression" if kind == "logistic" else "MultinomialNB"
    module = "linear_model" if kind == "logistic" else "naive_bayes"
    settings = "max_iter=1000" if kind == "logistic" else "alpha=1"
    detail = ("Logistic regression learns weights for a weighted sum of counts. max_iter limits the number of optimisation iterations."
              if kind == "logistic" else
              "Multinomial Naive Bayes counts words by class. alpha adds one to each feature count before converting to probabilities. This keeps unseen word and class combinations from receiving a probability of zero.")
    return ([
        ("from sklearn.pipeline import make_pipeline", "Import scikit-learn’s helper for connecting preprocessing to a model."),
        (f"from sklearn.{module} import {classifier}", f"Import the {classifier} estimator. {detail}"),
        ("from classifier_demo import vectorizer", "Use the course CountVectorizer factory to create the same word counting step as before."),
        ("from classifier_data import TRAIN_X, TRAIN_Y", "Import training text and aligned topic labels. The lesson corpus has already been split and checked for duplicates."),
        (f"model = make_pipeline(vectorizer(), {classifier}({settings}))", "Call both constructors. The outer parentheses pass their results in order to make_pipeline. The nested calls build an unfitted pipeline."),
        ("model.fit(TRAIN_X, TRAIN_Y)", "Fit the pipeline. The vectorizer learns the training columns. The estimator learns from training counts and labels."),
        ('report = ["robot arm motor"]', "A one-item list asks for a prediction on one report."),
        ("result = model.predict(report).tolist()", "Predict transforms the report with the fitted vocabulary and returns a label. Convert the returned array to a list for printing."),
        PRINT,
    ], {6: 'report = ["rocket moon"]'}, {6: 'report = ["wheel sensor"]'}, 7,
        "With the same fitted pipeline, predict the topic of “rocket moon”. Use the Python list form with single quotes.")


STAGES += [model_stage("logistic"), model_stage("bayes"), ([
    ("from sklearn.metrics import confusion_matrix", "Import the function that counts each combination of actual and predicted label."),
    ('actual = ["space", "space", "robotics", "robotics"]', "Store four editorial labels."),
    ('predicted = ["space", "robotics", "space", "robotics"]', "Store matching predictions in the same report order."),
    (TOPICS, "Choose the row and column order explicitly. Robotics comes before space, so space is the positive label in this example."),
    ("result = confusion_matrix(actual, predicted, labels=labels).tolist()", "Give actual labels first and predictions second. labels= names the ordering argument. Convert the array to a list of rows."),
    PRINT,
], {2: "predicted = actual"}, {2: 'predicted = ["robotics", "robotics", "robotics", "robotics"]'}, 4,
    "If predicted equals actual, what nested list prints? Put a space after each comma."),
([
    ("tp = 2", "Two reports were correctly predicted as space. These are true positives."),
    ("fp = 1", "One report predicted as space was actually robotics. This is a false positive."),
    ("fn = 3", "Three actual space reports were missed. These are false negatives."),
    ("predicted = tp + fp", "Add both groups predicted as space. This is the precision denominator."),
    ("actual = tp + fn", "Add both groups that actually are space. This is the recall denominator."),
    ("precision = tp / predicted if predicted else None", "Read if first. If the denominator is nonzero, divide. The else case uses None to show the score is undefined."),
    ("recall = tp / actual if actual else None", "Divide by the number of actual space reports. Use None if there are no such reports."),
    ("result = [precision, recall]", "Put precision first and recall second in a list."),
    PRINT,
], {0: "tp = 0", 1: "fp = 0"}, {0: "tp = 3", 1: "fp = 3", 2: "fn = 1"}, 6,
    "If tp and fp are both zero and fn is still three, what list prints? Use None for an undefined value and put a space after the comma.")]


def encode(value):
    if isinstance(value, CountVectorizer):
        return {"vocabulary": sorted(value.vocabulary_) if hasattr(value, "vocabulary_") else "unfitted"}
    if isinstance(value, Pipeline):
        return {"steps": [type(step).__name__ for _, step in value.steps],
                "fitted": hasattr(value[-1], "classes_")}
    if hasattr(value, "toarray"):
        return value.toarray().tolist()
    return value


def record(lines, notes):
    return record_script(lines, notes, "Call the function with these arguments.", encode_value=encode)


def build_classifier_lessons():
    recordings = []
    for program, prediction_edits, transfer_edits, missing, prompt in STAGES:
        lines, notes = map(list, zip(*program))
        prediction = [prediction_edits.get(i, line) for i, line in enumerate(lines)]
        answers, questions = [], []
        for edits in ({}, transfer_edits):
            practice = [edits.get(i, line) for i, line in enumerate(lines)]
            record(practice, notes)
            answer = practice[missing].strip()
            answers.append(answer)
            practice[missing] = practice[missing].replace(answer, "___", 1)
            questions.append("\n".join(practice))
        recordings.append(dict(lines=lines, steps=record(lines, notes), answers=answers,
                               questions=questions, prompt=prompt,
                               prediction=record(prediction, notes)[-1]["output"].rstrip("\n")))
    return recordings


def write_classifier_lessons():
    Path("classifier_lessons.json").write_text(json.dumps(build_classifier_lessons(), ensure_ascii=False, indent=2) + "\n")
