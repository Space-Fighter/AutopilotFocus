# Database (Postgres + pgvector)

One schema shared by the Python AI service and the Go API. **These SQL files own the schema**:
the Python and Go ORMs only map to the tables; they never create or alter them.

Board: full board frame 10 "Database schema".

## Start Postgres locally

From the repo root (needs Docker Desktop running and `.env`, see `docker-compose.yml`):

```bash
docker compose up -d
docker compose ps        # wait for (healthy)
```

## After adding or changing a migration: one command

```bash
./scripts/db-update.sh
```

It starts Postgres, applies every migration that hasn't run yet (tracked in the
`schema_migrations` table, so each runs exactly once, inside a transaction), then regenerates
the Python models and the Go code. Review the generated changes with `git diff` and commit
them together with the migration.

## The individual steps (what the script runs)

### Apply migrations by hand

```bash
for f in db/migrations/*.sql; do docker compose exec -T db psql -U autopilot -d autopilot -v ON_ERROR_STOP=1 -f - < "$f"; done
```

### Regenerate the code

Nobody hand-writes table classes: both languages generate them from the schema.

```bash
# Python (sqlacodegen, reads the live database) -> ai-service/src/ai_service/db_models.py
cd ai-service && uv run python scripts/gen_models.py

# Go (sqlc, reads db/migrations + api/internal/db/queries) -> api/internal/db/*.go
cd api && MSYS_NO_PATHCONV=1 docker run --rm -v "$(pwd -W)/..:/src" -w /src/api sqlc/sqlc:1.30.0 generate
```

(`pwd -W` and `MSYS_NO_PATHCONV` are for Git Bash on Windows; on macOS/Linux use `"$PWD/..:/src"`.)

## Changing a table

1. Add the next migration file (`003_…sql`). Never edit one that has already run.
2. Python needs the table? Add it to `TABLES` in `ai-service/scripts/gen_models.py`.
   Go needs new queries? Add them to `api/internal/db/queries/*.sql`.
3. Run `./scripts/db-update.sh`.
4. Fix whatever no longer compiles or type-checks: that's the drift, caught for you.

## Rules

- Plain Postgres + pgvector only, so the same files run on Neon or AWS RDS later.
- Generated files (`db_models.py`, `api/internal/db/*.go`) are never edited by hand.

| File | Creates |
|---|---|
| `001_content_facts.sql` | pgvector extension, `content_facts` (shared summary cache) |
| `002_core_tables.sql` | `users`, `goals`, `sessions`, `verdicts`, `appeals`, `daily_stats` |
| `003_page_verdicts.sql` | `page_verdicts` (shared block/allow cache, MVP) |
| `004_user_verdicts.sql` | `user_verdicts` (each user's own verdicts) + view `all_verdicts` (every verdict with `decided_by`) |
| `005_user_reasons.sql` | `user_verdicts.reason` (why the user disagrees) and `page_verdicts.wrong_reports` (how many users did) |
| `006_disagreements.sql` | view `disagreements` (the LLM's reason next to the user's); drops `user_verdicts.llm_decision`, always the opposite of `decision` |
