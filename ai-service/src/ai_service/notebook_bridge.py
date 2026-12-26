"""Lets the Chrome extension ask a notebook "block or allow?" while you test detection there.

It answers POST /v1/verdict on port 8080: the same address and shape as the Go API, so the
extension doesn't change when the Go API takes over. Run only one of the two at a time.

Board: stands in for MVP frame 4 (pipeline) behind the Go API's /v1/verdict.
"""

import socket
import threading
import time
from collections.abc import Callable

import uvicorn
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from .schemas import PageData

PORT = 8080

# What your check function gets and returns: page -> "block" / "allow", or (decision, reason).
Check = Callable[[PageData], str | tuple[str, str]]


class VerdictRequest(BaseModel):
    page: PageData


_running: tuple[uvicorn.Server, threading.Thread] | None = None


def connect(check: Check, port: int = PORT) -> list[dict]:
    """Start answering the extension in the background. Run again to restart.

    Returns a list that fills up with every page checked, so you can look at them later.
    """
    disconnect()
    with socket.socket() as s:
        if s.connect_ex(("127.0.0.1", port)) == 0:
            raise RuntimeError(f"Port {port} is in use. Stop the Go API or the other notebook first.")

    seen: list[dict] = []
    app = FastAPI()

    @app.post("/v1/verdict")
    def verdict(req: VerdictRequest) -> dict:
        page = req.page
        try:
            answer = check(page)
            decision, reason = answer if isinstance(answer, tuple) else (answer, "")
            if decision not in ("allow", "block"):
                raise ValueError(f'the decision must be "allow" or "block", got {decision!r}')
        except Exception as e:  # a bug in the notebook: show it there and in the side panel
            error = f"{type(e).__name__}: {e}"
            print(f"ERROR {page.title or page.url}\n      {error}")
            raise HTTPException(500, error) from e
        print(f"{decision.upper():5} {page.title or page.url}  ({reason})")
        seen.append({"decision": decision, "reason": reason, "page": page})
        return {"decision": decision, "reason": reason, "source": "llm"}

    # 127.0.0.1: only programs on this computer can reach it.
    config = uvicorn.Config(app, host="127.0.0.1", port=port, log_level="warning",
                            timeout_graceful_shutdown=1)
    server = uvicorn.Server(config)
    thread = threading.Thread(target=server.run, daemon=True)
    thread.start()
    while not server.started:
        if not thread.is_alive():
            raise RuntimeError("The server didn't start. See the error above.")
        time.sleep(0.05)

    global _running
    _running = (server, thread)
    print(f"Connected on port {port}. Checked pages are printed under the last cell you ran.")
    return seen


def disconnect() -> None:
    """Stop answering the extension."""
    global _running
    if _running:
        server, thread = _running
        server.should_exit = True
        thread.join(timeout=5)
        _running = None
