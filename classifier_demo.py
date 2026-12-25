"""Fit the small reviewed pipelines and export their numerical parameters."""
import json
from pathlib import Path

import sklearn
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline

from classifier_data import CORPUS, TRAIN_X, HELD_X, ascii_words, split_corpus

MODEL_NAMES = ["logistic", "bayes"]
SCENARIOS = ["robotics", "space"]
PROBES = ["rocket moon", "robot motor", "zephyr optics", "", "MOTOR motor 🚀 orbit", "gripper gripper wheel"]


def vectorizer():
    return CountVectorizer(tokenizer=ascii_words, token_pattern=None, lowercase=False)


def fit_model(model, scenario):
    train, _, _ = split_corpus()
    labels = [scenario if row[0] == "T12" else row[2] for row in train]
    estimator = LogisticRegression(max_iter=1000) if model == "logistic" else MultinomialNB(alpha=1)
    return make_pipeline(vectorizer(), estimator).fit(TRAIN_X, labels)


def build_models():
    _, held, duplicates = split_corpus()
    models = []
    for model in MODEL_NAMES:
        for scenario in SCENARIOS:
            pipeline = fit_model(model, scenario)
            features, estimator = pipeline.steps[0][1], pipeline.steps[1][1]
            if model == "logistic":
                offsets = [0.0, estimator.intercept_[0]]
                weights = [[0.0] * estimator.coef_.shape[1], estimator.coef_[0].tolist()]
            else:
                offsets = estimator.class_log_prior_.tolist()
                weights = estimator.feature_log_prob_.tolist()
            sources = HELD_X + PROBES
            expected = [
                dict(text=text, label=label, probabilities=probabilities)
                for text, label, probabilities in zip(
                    sources, pipeline.predict(sources).tolist(), pipeline.predict_proba(sources).tolist(), strict=True
                )
            ]
            models.append(dict(model=model, scenario=scenario,
                               classes=estimator.classes_.tolist(), terms=features.get_feature_names_out().tolist(),
                               offsets=offsets, weights=weights, expected=expected))
    return dict(version=sklearn.__version__, models=models,
                heldIds=[row[0] for row in held], duplicates=duplicates,
                corpus=[dict(id=key, text=text, label=label, family=family, partition=partition)
                        for key, text, label, family, partition in CORPUS])


def write_models():
    Path("classifier_models.json").write_text(json.dumps(build_models(), indent=2, ensure_ascii=False) + "\n")
