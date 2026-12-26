"""The verdicts in Postgres: the LLM's (page_verdicts) and the users' (user_verdicts).

page_verdicts remembers the LLM's answer, so a page costs one LLM call ever.
Shared by all users: a verdict says whether the page is a distraction in general, not for one person.
Keyed by page_identity.content_key(): "youtube:<video id>" or the normalized URL.

user_verdicts holds the users who disagreed, each with their reason. page_verdicts.wrong_reports
counts them, so the pages the LLM most often gets wrong are easy to find.
The view `disagreements` (migration 006) shows both sides: what the LLM thought and what the user thought.

Board: MVP frame 9 "cache setup" and frame 8 "the user disagrees with the LLM".
"""

from typing import Literal
from uuid import UUID

from sqlalchemy import Engine
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, func, select

from .db import new_session
from .models import PageVerdictRow, UserVerdictRow
from .schemas import PageData, Verdict


def _clean(goals: list[str] | None) -> list[str] | None:
    """Put goals in one standard form, so the same goals always find the same row.

    Postgres sees {a, b} and {b, a} as different arrays, so they are sorted. An empty list becomes None.
    """
    return sorted(goals) if goals else None


def _find_page(db: Session, key: str, goals: list[str] | None) -> PageVerdictRow | None:
    """The LLM's row for this page and these goals, or None."""
    # With no goals this compares with None. SQLAlchemy writes that as "IS NULL", because "= NULL" is
    # never true in SQL and would find nothing.
    query = select(PageVerdictRow).where(PageVerdictRow.content_key == key, PageVerdictRow.goals == _clean(goals))
    return db.exec(query).first()


def _find_user(db: Session, install_id: UUID, key: str, goals: list[str] | None) -> UserVerdictRow | None:
    """This user's own answer about the page, or None. The row stays locked until the session ends."""
    # with_for_update makes a second request for the same row wait. Without it, two Undos at the same
    # moment would both find the row and both lower the count.
    query = select(UserVerdictRow).where(
        UserVerdictRow.install_id == install_id,
        UserVerdictRow.content_key == key,
        UserVerdictRow.goals == _clean(goals),
    )
    return db.exec(query.with_for_update()).first()


def get_cached(engine: Engine, key: str, goals: list[str] | None = None) -> Verdict | None:
    """Return the saved verdict for this page, or None if we've never checked it.

    source="cache" tells the extension that no LLM was asked this time.
    """
    with new_session(engine) as db:
        row = _find_page(db, key, goals)
        return Verdict(decision=row.decision, reason=row.reason, source="cache") if row else None


def save(engine: Engine, key: str, goals: list[str] | None, page: PageData, verdict: Verdict) -> None:
    """Save a fresh LLM verdict, with the page content it was based on (training data for later).

    A fallback only means that no LLM could answer. Saving it would allow the page forever, so it is
    skipped and the page is checked again next time.
    """
    if verdict.source == "fallback":
        return
    with new_session(engine) as db:
        db.add(
            PageVerdictRow(
                content_key=key,
                goals=_clean(goals),
                decision=verdict.decision,
                reason=verdict.reason,
                page=page.model_dump(),
            )
        )
        try:
            db.commit()
        except IntegrityError:
            # Two users opened the same new page at the same moment, and the other verdict was saved first.
            # The table allows one row per page and goals, so this one is dropped.
            db.rollback()


def save_report(
    engine: Engine,
    install_id: UUID,
    key: str,
    goals: list[str] | None,
    decision: Literal["allow", "block"],
    reason: str,
) -> None:
    """Save that this user disagrees with the LLM about a page, and count them once.

    The user's row and the page's wrong_reports change in one commit: either both are saved or neither
    is, so the count always matches the rows.
    """
    with new_session(engine) as db:
        row = _find_user(db, install_id, key, goals)
        if row:
            # They reported this page before, so they are already counted. Only their answer changes.
            row.decision, row.reason, row.updated_at = decision, reason, func.now()
        else:
            db.add(
                UserVerdictRow(
                    install_id=install_id, content_key=key, goals=_clean(goals), decision=decision, reason=reason
                )
            )
            page_row = _find_page(db, key, goals)
            if page_row:
                # This becomes "SET wrong_reports = wrong_reports + 1", so Postgres does the adding. Adding in
                # Python would lose a report when two users read the same old number at the same moment.
                page_row.wrong_reports = PageVerdictRow.wrong_reports + 1
        db.commit()


def undo_report(engine: Engine, install_id: UUID, key: str, goals: list[str] | None) -> None:
    """Delete the user's answer and stop counting it: by taking it back, they agree with the LLM.

    As in save_report, both changes happen in one commit.
    """
    with new_session(engine) as db:
        row = _find_user(db, install_id, key, goals)
        if not row:
            return  # already undone, so the count stays as it is
        page_row = _find_page(db, key, goals)
        if page_row and page_row.wrong_reports > 0:
            page_row.wrong_reports = PageVerdictRow.wrong_reports - 1
        db.delete(row)
        db.commit()
