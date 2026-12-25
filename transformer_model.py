"""Explicit, local loading of the BERT checkpoint used in M10."""
from functools import lru_cache
from hashlib import file_digest
from importlib.metadata import version
import json
import os
from pathlib import Path

MODEL_ID = "google/bert_uncased_L-2_H-128_A-2"
REVISION = "30b0a37ccaaa32f332884b96992754e246e48c5f"
MODEL_FILES = json.loads(Path(__file__).with_name("transformer_model_files.json").read_text())


@lru_cache(maxsize=1)
def components():
    directory = os.environ.get("BABEL_TRANSFORMER_MODEL_DIR")
    if not directory:
        raise ValueError("Set BABEL_TRANSFORMER_MODEL_DIR to the verified local model directory. See TESTING.md.")
    folder = Path(directory).resolve()
    for name, expected in MODEL_FILES.items():
        with (folder / name).open("rb") as file:
            if file_digest(file, "sha256").hexdigest() != expected:
                raise ValueError(f"{name} differs from the pinned model revision")

    import torch
    from transformers import BertForMaskedLM, BertTokenizerFast

    torch.set_num_threads(1)
    tokenizer = BertTokenizerFast.from_pretrained(str(folder), local_files_only=True, do_lower_case=True)
    model, info = BertForMaskedLM.from_pretrained(
        str(folder), local_files_only=True, use_safetensors=True,
        attn_implementation="eager", output_loading_info=True,
    )
    if any(info[key] for key in ("missing_keys", "mismatched_keys", "error_msgs")):
        raise ValueError(f"Checkpoint must supply all used model weights: {info}")
    return tokenizer, model.eval()


def get_tokenizer():
    return components()[0]


def mask_position(ids):
    positions = (ids[0] == get_tokenizer().mask_token_id).nonzero()
    if positions.numel() != 1:
        raise ValueError("The example needs exactly one [MASK].")
    return int(positions.item())


def forward(text, remove_head=False):
    """Return actual Torch output and model inputs. Use only local author text."""
    import torch

    tokenizer, model = components()
    inputs = tokenizer(text, return_tensors="pt", return_offsets_mapping=True)
    offsets = inputs.pop("offset_mapping")
    position = mask_position(inputs["input_ids"])
    head_mask = None
    if remove_head:
        head_mask = torch.ones((model.config.num_hidden_layers, model.config.num_attention_heads))
        head_mask[0, 0] = 0
    with torch.inference_mode():
        output = model(**inputs, output_hidden_states=True, output_attentions=True, head_mask=head_mask)
    return inputs, offsets, position, output


def provenance():
    tokenizer, model = components()
    return dict(id=MODEL_ID, revision=REVISION, license="Apache-2.0", device="CPU",
                layers=model.config.num_hidden_layers, heads=model.config.num_attention_heads,
                hidden=model.config.hidden_size, vocab=tokenizer.vocab_size,
                libraries={name: version(name) for name in ("transformers", "torch", "tokenizers")})
