-- 006: see what the LLM thought next to what the user thought.
-- A row in user_verdicts means the user disagreed, so llm_decision was always the opposite of
-- decision. The LLM's answer and reason stay in one place: page_verdicts.
ALTER TABLE user_verdicts DROP COLUMN llm_decision;

-- SELECT * FROM disagreements;  one row per user who disagreed, with both sides.
CREATE OR REPLACE VIEW disagreements AS
    SELECT p.page->>'title' AS title,
           p.decision       AS llm_decision,
           p.reason         AS llm_reason,
           u.decision       AS user_decision,
           u.reason         AS user_reason,
           p.wrong_reports,
           u.content_key,
           u.goals,
           u.install_id,
           u.updated_at
      FROM user_verdicts u
      JOIN page_verdicts p
        ON p.content_key = u.content_key
       AND p.goals IS NOT DISTINCT FROM u.goals;  -- also matches when both are NULL (no goals)
