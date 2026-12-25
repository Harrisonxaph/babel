"""Author-only spaCy loading and source-aligned annotation export."""
from functools import lru_cache

import spacy

MODEL_NAME = "en_core_web_sm"
MODEL_VERSION = "3.8.0"
SPACY_VERSION = "3.8.11"


@lru_cache(maxsize=1)
def get_pipeline():
    if spacy.__version__ != SPACY_VERSION:
        raise ValueError(f"Use spaCy {SPACY_VERSION} to reproduce the course.")
    nlp = spacy.load(MODEL_NAME)
    if nlp.meta["version"] != MODEL_VERSION:
        raise ValueError(f"Use {MODEL_NAME} {MODEL_VERSION} to reproduce the course.")
    return nlp


def annotations(text):
    doc = get_pipeline()(text)
    return {
        "tokens": [
            dict(text=token.text, start=token.idx, end=token.idx + len(token.text),
                 pos=token.pos_, dep=token.dep_, head=token.head.i, sentence=token.sent.start)
            for token in doc
        ],
        "entities": [
            dict(text=entity.text, start=entity.start_char, end=entity.end_char, label=entity.label_)
            for entity in doc.ents
        ],
    }


def provenance():
    nlp = get_pipeline()
    return dict(model=MODEL_NAME, version=nlp.meta["version"], spacy=spacy.__version__,
                license=nlp.meta["license"], components=nlp.pipe_names)
