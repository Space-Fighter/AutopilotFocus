"""HTTP service the Chrome extension calls.

POST /v1/verdict       {page} -> {decision, reason, source}
POST /v1/reports       {install_id, page, decision, reason} -> {accepted, message}
POST /v1/reports/undo  {install_id, page}

Run from ai-service/:  uv run uvicorn ai_service.api:app --port 8080
Port 8080 is where the extension looks (extension/src/api.ts). The notebook connection
(notebook_bridge.py) uses the same port: run only one of them at a time.
Needs Postgres running with the migrations applied (repo-root db/README.md).

Board: MVP frame 1 "Python AI service" (the extension now calls it directly, no Go API).
"""

from contextlib import asynccontextmanager
from typing import Literal
from uuid import UUID

from fastapi import FastAPI
from pydantic import BaseModel, Field

from .db import check_connection
from .page_identity import content_key
from .pipeline import classify
from .reasons import ASK_AGAIN, is_generic
from .schemas import PageData, Verdict
from .services import build_services
from .verdict_cache import save_report, undo_report


class VerdictRequest(BaseModel):
    page: PageData
    goals: list[str] | None = None  # None = no goals (the MVP). Later: goal-based allow/block.


class ReportRequest(BaseModel):
    """The user disagrees with the LLM about this page. decision = what they say it should be."""

    install_id: UUID  # random, made by the extension: counts each person once
    page: PageData  # url and video_id are enough: the content is already in page_verdicts
    decision: Literal["allow", "block"]
    reason: str = Field(max_length=500)
    goals: list[str] | None = None


class ReportAnswer(BaseModel):
    accepted: bool
    message: str = ""  # what to tell the user when the reason is refused


class UndoRequest(BaseModel):
    install_id: UUID
    page: PageData
    goals: list[str] | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Build everything once at startup (LLM clients, DB connection pool).
    app.state.services = build_services()
    check_connection(app.state.services.engine)  # every request needs Postgres, so don't start without it
    yield
    app.state.services.engine.dispose()  # close the DB connections on shutdown


app = FastAPI(title="AutopilotFocus AI service", lifespan=lifespan)


@app.get("/health")
def health() -> dict:
    return {"ok": True}


@app.post("/v1/verdict")
def verdict_endpoint(req: VerdictRequest) -> Verdict:
    return classify(req.page, app.state.services, req.goals)


@app.post("/v1/reports")
def report_endpoint(req: ReportRequest) -> ReportAnswer:
    """Refuse a generic reason; save a genuine one. The extension unblocks only if accepted."""
    s, reason = app.state.services, req.reason.strip()
    if is_generic(reason, s.embedder):
        return ReportAnswer(accepted=False, message=ASK_AGAIN)
    save_report(s.engine, req.install_id, content_key(req.page), req.goals, req.decision, reason)
    return ReportAnswer(accepted=True)


@app.post("/v1/reports/undo", status_code=204)
def undo_endpoint(req: UndoRequest) -> None:
    undo_report(app.state.services.engine, req.install_id, content_key(req.page), req.goals)
