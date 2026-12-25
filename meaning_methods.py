"""Transparent scoring functions shared by the Meaning lab's Python examples."""
from collections import Counter
from math import fsum, sqrt
import re


def cosine(a, b):
    if len(a) != len(b):
        raise ValueError("Vectors must use the same number of coordinates")
    denominator = sqrt(fsum(value * value for value in a)) * sqrt(fsum(value * value for value in b))
    return fsum(left * right for left, right in zip(a, b, strict=True)) / denominator if denominator else None


def lexical(left, right):
    counts = [Counter(word.lower() for word in re.findall(r"[A-Za-z]+", text)) for text in (left, right)]
    terms = sorted(counts[0].keys() | counts[1].keys())
    return cosine([counts[0][term] for term in terms], [counts[1][term] for term in terms])
