# MVP board

A general-purpose distraction blocker, with no goals. The extension reads the page you open. The Python service sends the page's
**critical parts** to an LLM, which answers **block or allow** and gives a reason. Cat videos, gaming and gossip are blocked.
Study, work and tools are allowed. Verdicts are saved in Postgres, so each page costs at most one LLM call.

- **Board:** [autopilot-focus-mvp.excalidraw](autopilot-focus-mvp.excalidraw)
- **Source:** [diagrams.py](diagrams.py). Regenerate it with `python .plans/architecture/mvp/diagrams.py`.

| # | Frame |
|---|---|
| 1 | MVP — system overview |
| 2 | MVP — Chrome extension |
| 3 | MVP — one page, start to finish |
| 4 | MVP — Python AI service (#11–#17 = function numbers) |
| 5 | MVP — what the LLM sees |
| 6 | MVP — build order |
| 7 | MVP — database tables (Postgres) |
| 8 | MVP — the user disagrees with the LLM (#18–#20) |
| 9 | MVP — cache setup: user's choice → local cache (proposed) → Postgres → LLM |

## In the MVP

- **Extension** (built). The side panel has an auto-check switch, "Check this page", "This is a distraction"
  (blocks the page), "Block all of <site>", "Unblock" (needs a genuine reason) and "Undo". The user's choices are kept and
  applied on every visit. Private pages are never sent. A blocked page gets the alien abduction
  animation, then a blur with the reason.
- **Python AI service** (`ai-service/`, port 8080). The extension calls it directly with `POST /v1/verdict {page}`.
  It works in three steps: cache (Postgres `page_verdicts`), then the LLM (Gemini 3.5 Flash-Lite → Cerebras → Groq), then save.
  If no LLM answers, the page is allowed and checked again next time.
- **Reports.** When a user disagrees with the LLM, `POST /v1/reports` saves their answer and reason and counts it on the page.
  Generic reasons are refused. `POST /v1/reports/undo` deletes it again.

## Parked

Goals, the Go API, the FAISS summary cache and the goal matcher are in [../future/goal-faiss-pipeline/](../future/goal-faiss-pipeline/).
Distillation, a classifier trained on the saved verdicts, is in [../future/distillation/](../future/distillation/).
Sign-in, appeals and stats come later. The full design is in [../diagrams.py](../diagrams.py).
