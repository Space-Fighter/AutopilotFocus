"""Checks the reason a user gives when they disagree with the LLM.

A generic reason ("idk", "just because") is refused: it would let people click past a block, and it
teaches us nothing. A genuine one ("my teacher assigned this video") is saved with their answer.

How: turn the reason into a vector and compare it with the vectors of reasons we know are generic.
Close to any of them = the same empty reason in other words.

Board: MVP frame 8.
"""

from functools import lru_cache

import numpy as np

from .embedder import Embedder, cosine

GENERIC_REASONS = [
    "idk", "I don't know", "no reason", "just because", "because I want to",
    "I want to watch it", "I like this", "because it is fun", "I feel like it", "I need it", "it is important",
    "I am bored", "I'm taking a break", "just five minutes",
    "let me in", "open the page", "please unblock this page",
    "this page is fine", "it's not a distraction", "it is a distraction", "it is distracting", "this is wrong",
    "asdf",
]

# Measured with bge-small on sentences outside the list. Unrelated short sentences already score
# 0.5-0.7 with this model, so the cut-off has to be high. Raise it if genuine reasons get refused.
GENERIC_THRESHOLD = 0.74

# "study" or "for work" says too little to judge, whatever it means.
MIN_WORDS = 3

ASK_AGAIN = "That's too general. Say what is on this page and why it is or isn't useful to you."


@lru_cache(maxsize=1)
def _generic_vectors(embedder: Embedder) -> list[np.ndarray]:
    """The vectors of GENERIC_REASONS. Kept after the first call, because the list never changes."""
    return [embedder.embed(generic) for generic in GENERIC_REASONS]


def is_generic(reason: str, embedder: Embedder) -> bool:
    """True if the reason is too empty to accept."""
    if len(reason.split()) < MIN_WORDS:
        return True
    vector = embedder.embed(reason)
    # One close match is enough: the reason then says the same as a generic one, in other words.
    return any(cosine(vector, generic) >= GENERIC_THRESHOLD for generic in _generic_vectors(embedder))
