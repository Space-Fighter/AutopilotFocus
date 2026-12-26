-- 004: what each user decided themselves, and one place that says who decided every verdict.
-- Spec §0 rule 1: the user's verdict is final, for that user only.
--   page_verdicts (003)  shared, decided by the LLM, one row per page
--   user_verdicts (004)  per user, decided by the user, never changes what other users see
-- Owned by these SQL migrations. The Python ORM only maps to them (scripts/gen_models.py).

-- One row per (install, page or site). Clicking again updates the row (latest answer wins).
CREATE TABLE IF NOT EXISTS user_verdicts (
    id            bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    install_id    uuid        NOT NULL,           -- random ID the extension makes on install; no sign-in, no name
    content_key   text        NOT NULL,           -- a page: "youtube:<id>" or URL · a whole site: "site:<host>"
    goals         text[],                         -- the user's goals when they decided. NULL = no goals (the MVP)
    decision      text        NOT NULL CHECK (decision IN ('allow', 'block')),
                                                  -- block = "This is a distraction", allow = "Unblock"
    llm_decision  text        CHECK (llm_decision IN ('allow', 'block')),
                                                  -- what the LLM had said (NULL: no LLM verdict yet)
                                                  -- decision <> llm_decision = the user disagreed with the LLM
    created_at    timestamptz NOT NULL DEFAULT now(),
    updated_at    timestamptz NOT NULL DEFAULT now(),
    UNIQUE NULLS NOT DISTINCT (install_id, content_key, goals)
);

-- "How many users disagreed about this page?" looks rows up by page.
CREATE INDEX IF NOT EXISTS user_verdicts_content_key_idx ON user_verdicts (content_key);

-- Every verdict with who decided it, for training data and for counting disagreements.
-- Default-list and navigation verdicts are fixed rules, decided in the extension: nothing to store.
CREATE OR REPLACE VIEW all_verdicts AS
    SELECT content_key, goals, decision, 'llm'::text  AS decided_by, NULL::uuid AS install_id, created_at
      FROM page_verdicts
    UNION ALL
    SELECT content_key, goals, decision, 'user'::text AS decided_by, install_id,               updated_at
      FROM user_verdicts;
