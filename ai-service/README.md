# AutopilotFocus AI service (Python)

Decides whether a page is a distraction for a student or office worker: block or allow, and why.
General purpose, no goals. Board: MVP frame 4.

```
POST /v1/verdict {page} -> seen before? (Postgres page_verdicts) -> yes: saved verdict
                                                                 -> no: LLM decides -> save -> verdict
```

## Setup

```bash
uv sync
cp .env.example .env   # then add at least one API key
```

## Files

| File | What it does |
|------|--------------|
| `pipeline.py` | `classify`: cache, then the LLM, then save. If no LLM answers, the page is allowed and checked again next time |
| `detector.py` | The prompt, the parts of the page the LLM sees, and the check of its answer |
| `llm.py` | The provider chain: when one is out of quota, out of credit or down, the next one answers |
| `verdict_cache.py` | Reads and writes verdicts and user reports in Postgres |
| `reasons.py` | `is_generic`: refuses empty reasons by comparing embeddings |
| `page_identity.py` | One name per page, so every link to it shares one verdict |

Needs Postgres: from the repo root `docker compose up -d`, then `./scripts/db-update.sh`.

## Run

```bash
uv run python eval/run_eval.py                    # Step 0: accuracy test
uv run uvicorn ai_service.api:app --port 8080     # the service the extension calls
```
