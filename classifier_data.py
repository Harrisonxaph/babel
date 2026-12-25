"""Fictional topic labels and preassigned evaluation groups for M7."""
import re

# ID, report, editorial label, source family, assigned partition
CORPUS = [
    ("T01", "orbit moon telescope", "space", "moon-observer", "train"),
    ("T02", "ORBIT moon telescope!", "space", "moon-observer", "train"),
    ("T03", "rocket launch orbit", "space", "rocket-flight", "train"),
    ("T04", "satellite solar orbit", "space", "solar-observer", "train"),
    ("T05", "moon crater rover", "space", "crater-scout", "train"),
    ("T06", "galaxy telescope star", "space", "star-survey", "train"),
    ("T07", "robot arm motor", "robotics", "arm-assembly", "train"),
    ("T08", "motor wheel controller", "robotics", "wheel-drive", "train"),
    ("T09", "robot sensor obstacle", "robotics", "obstacle-course", "train"),
    ("T10", "gripper arm controller", "robotics", "gripper-control", "train"),
    ("T11", "wheel motor sensor", "robotics", "wheel-diagnostics", "train"),
    ("T12", "orbit motor controller", "robotics", "mixed-brief", "train"),
    ("E01", "moon telescope spectrometer", "space", "lunar-survey", "held"),
    ("E02", "robot gripper arm", "robotics", "gripper-demo", "held"),
    ("E03", "rocket launch fuel", "space", "fuel-check", "held"),
    ("E04", "sensor motor calibration", "robotics", "calibration", "held"),
    ("E05", "moon rover motor controller", "space", "rover-expedition", "held"),
    ("E06", "satellite orbit robot arm", "robotics", "orbital-repair", "held"),
    ("E07", "zephyr optics", "space", "optics-brief", "held"),
    ("E08", "wheel controller diagnostics", "robotics", "controller-log", "held"),
    ("E09", "WHEEL controller diagnostics!", "robotics", "controller-log", "held"),
]
LABELS = ["robotics", "space"]


def ascii_words(document):
    """Keep ASCII words and fold their case identically in Python and JS."""
    return [match.lower() for match in re.findall(r"[A-Za-z]+", document)]


def split_corpus(corpus=CORPUS):
    """Validate partition isolation before fitting any data-derived features."""
    seen_ids, families, copies = set(), {}, {}
    kept, duplicates = [], {}
    for row in corpus:
        key, text, label, family, partition = row
        words = tuple(ascii_words(text))
        if key in seen_ids or label not in LABELS or partition not in ("train", "held") or not words:
            raise ValueError("Invalid corpus row")
        seen_ids.add(key)
        if families.setdefault(family, partition) != partition:
            raise ValueError("A source family crosses the split")
        if words in copies:
            original = copies[words]
            if original[4] != partition:
                raise ValueError("A token-equivalent copy crosses the split")
            if original[2] != label:
                raise ValueError("Token-equivalent copies have conflicting labels")
            duplicates[key] = original[0]
        else:
            copies[words] = row
            kept.append(row)
    train = [row for row in kept if row[4] == "train"]
    held = [row for row in kept if row[4] == "held"]
    if {row[2] for row in train} != set(LABELS) or not held:
        raise ValueError("The split requires both training classes and held-out examples")
    return train, held, duplicates


train, held, _ = split_corpus()
TRAIN_X = [row[1] for row in train]
TRAIN_Y = [row[2] for row in train]
HELD_X = [row[1] for row in held]
HELD_Y = [row[2] for row in held]
