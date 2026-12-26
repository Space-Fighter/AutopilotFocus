# Parked: goal matching + FAISS summary cache

Built Oct–Nov 2026, parked on 2026-12-18 when the MVP became a general-purpose blocker with no goals
(the LLM answers block / allow directly; see `ai-service/src/ai_service/detector.py`).

## What it did

```
page -> summary (cache: exact key -> FAISS similar page -> else LLM describes it)
     -> embedding match vs the user's goal -> related: allow / unrelated: block / unclear: LLM judge
```

## Files in `code/` (as they were in ai-service/src/ai_service/)

| File | What it is |
|---|---|
| `pipeline.py` | The goal-based `classify(page, goal, services)` |
| `facts_cache.py` | `get_facts`: exact key -> FAISS -> LLM describe -> save to `content_facts` |
| `summary_index.py` | FAISS index over page vectors, rebuilt from Postgres at startup |
| `matcher.py` | `facts_text`, goal vectors, similarity bands |
| `judge.py` | LLM judge for the "unclear" band |

Still in ai-service (used by the detection notebook): `describer.py`, `embedder.py`.
The `content_facts` table (migration 001) is unchanged.

## Bringing it back

Copy the files back into `ai-service/src/ai_service/`, restore `Goal` in `schemas.py`, and add
`embedder`, `index` and `goal_vectors` back to `services.py` (see git history before 2026-12-18).
The embedding / FAISS ideas live on in [../distillation/](../distillation/).
