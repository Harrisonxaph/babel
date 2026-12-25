"""Explicit local loading for authoring. The browser ships the small recordings."""
from functools import lru_cache
from hashlib import file_digest
from importlib.metadata import version
import json
import os
from pathlib import Path

MODEL_ID = "sentence-transformers/all-MiniLM-L6-v2"
REVISION = "1110a243fdf4706b3f48f1d95db1a4f5529b4d41"
MODEL_FILES = json.loads(Path(__file__).with_name("meaning_model_files.json").read_text())
DIMENSIONS = 384


@lru_cache(maxsize=1)
def get_encoder():
    directory = os.environ.get("BABEL_MEANING_MODEL_DIR")
    if not directory:
        raise ValueError("Set BABEL_MEANING_MODEL_DIR to the pinned local model folder. See TESTING.md.")
    folder = Path(directory).resolve()
    for relative, expected in MODEL_FILES.items():
        with (folder / relative).open("rb") as stream:
            actual = file_digest(stream, "sha256").hexdigest()
        if actual != expected:
            raise ValueError(f"Model file does not match the pinned revision: {relative}")

    import torch
    from sentence_transformers import SentenceTransformer

    torch.set_num_threads(1)
    encoder = SentenceTransformer(
        str(folder), device="cpu", local_files_only=True, trust_remote_code=False,
        model_kwargs={"use_safetensors": True},
    )
    if encoder.get_sentence_embedding_dimension() != DIMENSIONS:
        raise ValueError("Unexpected embedding size")
    return encoder


def provenance():
    return dict(id=MODEL_ID, revision=REVISION, license="Apache-2.0", dimensions=DIMENSIONS,
                maxTokens=get_encoder().max_seq_length, normalised=True, device="CPU",
                libraries={name: version(name) for name in ("sentence-transformers", "transformers", "torch")})
