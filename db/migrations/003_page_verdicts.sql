-- 003: shared verdict cache for the general-purpose MVP (no goals).
-- One row per page (and goals): the LLM's block/allow answer, reused for every user who opens the same page.
-- Owned by these SQL migrations. The Python ORM only maps to it (scripts/gen_models.py).
--
-- `page` keeps what the extension sent (title, description, text...). It is the training data
-- for the classifier in .plans/architecture/future/distillation/. It holds page content only,
-- never who opened it.

CREATE TABLE IF NOT EXISTS page_verdicts (
    id           bigint      GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    content_key  text        NOT NULL,            -- page_identity.content_key(): "youtube:<id>" or the normalized URL
    goals        text[],                          -- the goals the LLM judged against. NULL = no goals (the MVP).
                                                  -- Later: goal-based allow/block. Store them sorted, so the same
                                                  -- goals in another order hit the same row.
    decision     text        NOT NULL CHECK (decision IN ('allow', 'block')),
    reason       text        NOT NULL,            -- one short sentence shown on the block screen
    page         jsonb       NOT NULL,            -- the PageData the decision was made from
    created_at   timestamptz NOT NULL DEFAULT now(),
    -- One verdict per page per set of goals. NULLS NOT DISTINCT: two rows with goals NULL
    -- count as duplicates (by default SQL treats NULLs as all different).
    UNIQUE NULLS NOT DISTINCT (content_key, goals)
);
