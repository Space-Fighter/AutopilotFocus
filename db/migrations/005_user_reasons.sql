-- 005: why a user disagreed with the LLM, and how many users disagreed about each page.
-- Spec §0 rule 1. Read later (by a person or an AI agent) to judge which reports are genuine
-- before training on them.

-- The user's own reason, checked first so "idk" and "just because" never get here (reasons.py).
-- The page itself is in page_verdicts.page, under the same content_key.
ALTER TABLE user_verdicts ADD COLUMN reason text NOT NULL;

-- How many users said the LLM got this page wrong. Saving a report adds 1, undoing it takes 1 off.
ALTER TABLE page_verdicts ADD COLUMN wrong_reports integer NOT NULL DEFAULT 0 CHECK (wrong_reports >= 0);
