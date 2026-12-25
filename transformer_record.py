"""Generate the two checked-in M10 fixtures using verified pretrained weights."""
import json
from pathlib import Path

from lesson_trace import record_script
from transformer_model import forward, get_tokenizer, provenance

EXAMPLES = [
    ("Robodog", "The robodog explored [MASK] Valley.", 2),
    ("Robot", "The robot explored [MASK] Valley.", 2),
    ("River bank", "The river bank was covered in [MASK].", 3),
    ("Central bank", "The central bank was closed on [MASK].", 3),
    ("Rover landing", "The rover landed on [MASK].", 5),
    ("Probe landing", "🚀 The probe landed on the [MASK].", 7),
]
PRINT = ("print(result)", "Pass the result to print to see it in the output.")
TOKENIZER = ("from transformer_model import get_tokenizer", "Import the course loader for the pretrained WordPiece tokenizer.")
LOAD = ("tokenizer = get_tokenizer()", "Call the loader. It returns the tokenizer that shares its vocabulary with the model.")
FORWARD = ("from transformer_model import forward", "Import the course helper. It tokenizes the prompt and runs the local pretrained BERT model on CPU.")
INFERENCE = ("inputs, offsets, mask, output = forward(text)", "Call forward with the prompt. Commas unpack the four returned values in order. mask gives the position of the blank.")
MASK_SCORES = ("scores = output.logits[0, mask]", "The brackets select the first and only prompt, then the masked position. Its remaining axis holds one logit per vocabulary entry.")


def tensor_values(tensor):
    """Round values for compact browser recordings, using Torch float64."""
    import torch

    return tensor.to(dtype=torch.float64).round(decimals=7).tolist()


def distribution(scores, count=5):
    import torch

    raw = scores.double()
    ids = raw.topk(count).indices
    remaining = torch.ones_like(raw, dtype=torch.bool)
    remaining[ids] = False
    probabilities = raw.softmax(dim=-1)
    tokenizer = get_tokenizer()
    return dict(top=[
        dict(id=int(index), token=tokenizer.convert_ids_to_tokens(int(index)),
             logit=float(raw[index]), probability=float(probabilities[index]))
        for index in ids
    ], total=float(probabilities.sum()),
        otherProbability=float(probabilities[remaining].sum()),
        otherLogSumExp=float(raw[remaining].logsumexp(dim=0)))


def tensor_fixture():
    cases = []
    for title, text, focus in EXAMPLES:
        inputs, offsets, mask, output = forward(text)
        ids = inputs["input_ids"][0].tolist()
        spans = offsets[0].tolist()
        pieces = get_tokenizer().convert_ids_to_tokens(ids)
        cases.append(dict(title=title, text=text, mask=mask, focus=focus,
                          tokens=[dict(piece=piece, id=token_id, span=span if span[0] != span[1] else None)
                                  for piece, token_id, span in zip(pieces, ids, spans, strict=True)],
                          inputVectors=tensor_values(output.hidden_states[0][0]),
                          finalVectors=tensor_values(output.hidden_states[-1][0]),
                          attention=[tensor_values(layer[0]) for layer in output.attentions],
                          distribution=distribution(output.logits[0, mask])))
    _, _, mask, intervened = forward(EXAMPLES[3][1], remove_head=True)
    _, _, _, baseline = forward(EXAMPLES[3][1])
    first_id = int(baseline.logits[0, mask].argmax())
    after = intervened.logits[0, mask].double().softmax(dim=-1)
    return dict(provenance=provenance(), cases=cases,
                intervention=dict(case=3, layer=0, head=0,
                                  distribution=distribution(intervened.logits[0, mask]),
                                  baselineLeaderProbability=float(after[first_id])))


def script(stage, variant):
    index = [(0, 1), (0, 1), (2, 3), (4, 5), (4, 5), (4, 5), (3, 4)][stage][variant]
    _, text, focus = EXAMPLES[index]
    source = ("text = " + json.dumps(text, ensure_ascii=False), "Store the exact prompt, including the bracketed mask marker.")
    if stage == 0:
        body = [TOKENIZER, LOAD, source,
                ("result = tokenizer.tokenize(text)", "Use tokenize to return the list of pieces. The ## prefix marks a continuation inside a word."), PRINT]
        return body, 3
    if stage == 1:
        body = [TOKENIZER, LOAD, source,
                ('inputs = tokenizer(text, return_tensors="pt")', "Call the tokenizer with text and request PyTorch tensors. It adds the boundary markers."),
                ('result = inputs["input_ids"][0].tolist()', "Use the quoted dictionary key to get IDs. Index zero takes this prompt and tolist turns its tensor into a Python list."), PRINT]
        return body, 4
    if stage == 2:
        body = [FORWARD, source, INFERENCE,
                ("hidden = output.hidden_states[-1]", "Index minus one reads the final layer, after the token has interacted with other positions."),
                (f"position = {focus}", "Choose the recorded position of bank in this prompt."),
                ("vector = hidden[0, position]", "Select the first prompt and this position. The remaining numbers describe the token after processing."),
                ("result = int(vector.shape[0])", "Read the size of the vector’s first and only axis. int converts it to a plain Python integer."), PRINT]
        return body, 5
    if stage == 3:
        body = [FORWARD, source, INFERENCE,
                ("layer = output.attentions[0]", "Take the first transformer layer’s attention tensor."),
                ("row = layer[0, 0, mask]", "Read the first prompt, the first head and the query position at the mask. The remaining axis lists keys."),
                ("result = round(float(row.sum()), 3)", "Add the row with sum, turn the scalar tensor into a float and round it for reading."), PRINT]
        return body, 4
    if stage == 4:
        body = [("from transformer_model import forward, get_tokenizer", "Import the model runner and the matching tokenizer in one line."),
                source, INFERENCE, MASK_SCORES,
                ("best = int(scores.argmax())", "argmax finds the index of the largest score. Here the index is the vocabulary ID."),
                ("result = get_tokenizer().convert_ids_to_tokens(best)", "Load the tokenizer and look up the original vocabulary piece by its ID."), PRINT]
        return body, 4
    if stage == 5:
        body = [FORWARD, source, INFERENCE, MASK_SCORES,
                ("probabilities = scores.softmax(dim=-1)", "Call PyTorch softmax along the vocabulary axis. dim=-1 means the last axis. The returned probabilities compete for a total of one."),
                ("result = round(float(probabilities.sum()), 3)", "Sum across all 30,522 entries, convert to float and round to three places."), PRINT]
        return body, 4
    body = [("from transformer_model import forward", "Use the same pretrained model for both runs."),
            source, INFERENCE,
            ("_, _, _, changed = forward(text, remove_head=True)", "Run the same prompt again, this time masking head one in layer one. By convention underscore marks values we can ignore here."),
            ("before = int(output.logits[0, mask].argmax())", "Find the highest scoring vocabulary ID in the original run."),
            ("after = int(changed.logits[0, mask].argmax())", "Find the highest scoring ID after removing the head."),
            ("result = before != after", "The two characters != ask whether the IDs differ. Python returns True if they do."), PRINT]
    return body, 6


PROMPTS = [
    "Use “The robot explored [MASK] Valley.” What list of pieces prints? Use Python’s single quotes and a space after each comma.",
    "Use the Robot prompt. Print its ID list with a space after each comma.",
    "Use the Central bank prompt. How many coordinates does the final vector contain?",
    "Use the Probe landing prompt. What does the first head’s mask row sum to? Include the printed decimal.",
    "Use Probe landing. Which vocabulary piece has the highest logit? Enter the piece without quotes.",
    "Use Probe landing. What does the full probability distribution sum to? Include the printed decimal.",
    "Use Rover landing. Does the highest-scoring ID change after removing the head? Enter True or False.",
]


def snapshot(value):
    from torch import Tensor
    from transformers.modeling_outputs import MaskedLMOutput
    from transformers.tokenization_utils_base import BatchEncoding

    if isinstance(value, Tensor):
        shape = list(value.shape)
        return {"shape": shape, "first values": tensor_values(value.flatten()[:6])}
    if isinstance(value, MaskedLMOutput):
        return {"logits shape": list(value.logits.shape),
                "hidden tensors": len(value.hidden_states),
                "attention layers": len(value.attentions)}
    if isinstance(value, BatchEncoding):
        return {"fields": list(value)}
    if hasattr(value, "vocab_size"):
        return {"vocabulary size": value.vocab_size}
    return value


def lesson_fixture():
    lessons = []
    for stage, prompt in enumerate(PROMPTS):
        recordings, answers, questions, outcomes = [], [], [], []
        for variant in (0, 1):
            program, missing = script(stage, variant)
            lines, notes = map(list, zip(*program))
            steps = record_script(lines, notes, "", encode_value=snapshot)
            answer = lines[missing].strip()
            question = lines.copy()
            question[missing] = lines[missing].replace(answer, "___", 1)
            answers.append(answer)
            questions.append("\n".join(question))
            outcomes.append(steps[-1]["output"].rstrip("\n"))
            recordings.append((lines, steps))
        lines, steps = recordings[0]
        lessons.append(dict(lines=lines, steps=steps, questions=questions,
                            answers=answers, prompt=prompt, prediction=outcomes[1]))
    return lessons


if __name__ == "__main__":
    for name, value in (("transformer_tensors.json", tensor_fixture()), ("transformer_lessons.json", lesson_fixture())):
        Path(name).write_text(json.dumps(value, ensure_ascii=False, separators=(",", ":")) + "\n")
