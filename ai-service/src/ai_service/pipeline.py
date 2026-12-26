"""The whole check for one page: cache -> LLM -> save.

  page -> seen before? (Postgres)  yes -> saved verdict
                                   no  -> detect() asks the LLM -> save -> verdict
  every LLM failed -> allow, and don't save, so the page is checked again next time

Board: MVP frame 4 "Python AI service".
"""

import logging

from pydantic import ValidationError

from .detector import detect
from .llm import AllProvidersExhausted
from .page_identity import content_key
from .schemas import PageData, Verdict
from .services import Services
from .verdict_cache import get_cached, save

log = logging.getLogger(__name__)

# When the AI can't answer, allow the page and recheck it next time.
RECHECK = Verdict(
    decision="allow",
    reason="Couldn't check this page right now. It will be rechecked.",
    source="fallback",
)


def classify(page: PageData, s: Services, goals: list[str] | None = None) -> Verdict:
    """Return allow or block for this page, asking the LLM only if nobody has checked it before.
    goals is None in the MVP. It is part of the lookup, because the same page can be a distraction
    for one goal and useful for another.
    """
    key = content_key(page)  # one name per page, so every link to the same video finds the same row
    cached = get_cached(s.engine, key, goals)
    if cached:
        return cached

    try:
        verdict = detect(page, s.llm)
    except (AllProvidersExhausted, ValidationError) as error:
        # No usable answer. A blocker that blocks when it is broken locks people out of their work, so
        # the page is allowed. It isn't saved, so the next visit asks the LLM again.
        log.warning("Couldn't check %s: %s", key, error)
        return RECHECK

    save(s.engine, key, goals, page, verdict)
    return verdict
