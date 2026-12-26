"""AutopilotFocus MVP board (Excalidraw).

General-purpose distraction blocker, no goals: the LLM reads the critical parts of a page and
answers block or allow. Cat videos, gaming, gossip: blocked. Study, work, tools: allowed.
Everything else is parked (see ../future/ and ../diagrams.py for the full design).

Regenerate:  python .plans/architecture/mvp/diagrams.py
Previews:    python .claude/skills/excalidraw-architecture/scripts/render.py .plans/architecture/mvp/autopilot-focus-mvp.excalidraw
"""
import os
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, ".claude", "skills", "excalidraw-architecture", "scripts"))
from excal import Sheet, MUTED  # noqa: E402

S = Sheet()
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "autopilot-focus-mvp.excalidraw")


# ------------------------------------------------------------------------ 1
with S.frame("overview", "MVP — system overview", 2200, 1000,
             "Two parts: the extension reads the page, the Python service asks an LLM \"distraction or not?\". No goals, no Go API."):
    S.box("user", 40, 450, 140, 80, "Student /\nworker", "gray", shape="ellipse", size=15)

    S.zone("ext", 230, 170, 460, 680, "Chrome extension (WXT · React · TS)", "blue")
    S.box("panel", 270, 230, 380, 130, "Side panel\nauto-check switch · Check this page\nThis is a distraction · Unblock + why · Undo", size=15)
    S.box("sw", 270, 450, 380, 110, "Service worker\nwatches tabs · calls the AI", size=16)
    S.box("page", 270, 650, 380, 150, "In the page\nread it (private pages skipped)\nblock: alien abduction + blur", size=15)

    S.zone("py", 800, 170, 700, 680, "Python AI service · port 8080 (your PC now, a server later)", "yellow")
    S.box("api", 840, 250, 300, 110, "api.py\nPOST /v1/verdict\nPOST /v1/reports (+ /undo)", "yellow", size=16)
    S.box("cls", 840, 560, 300, 120, "classify()\ncache → LLM → save", "yellow", size=16)
    S.cylinder("pg", 1220, 230, 250, 160, "Postgres\npage_verdicts\nuser_verdicts")

    S.zone("llm", 1600, 250, 560, 520, "LLM providers (providers.toml)", "gray")
    S.box("prov", 1640, 330, 480, 380,
          "1. Gemini 3.5 Flash-Lite\n2. Cerebras gpt-oss-120b\n3. Groq gpt-oss-20b\n4. Groq gpt-oss-120b\n"
          "5. OpenAI gpt-4o-mini (paid)\n\nquota used up → next one", "gray", size=16)

    S.arrow("user", "panel", "")
    S.arrow("panel", "sw", "")
    S.arrow("sw", "page", "", both=True)
    S.arrow("sw", "api", "{page}")
    S.arrow("api", "cls", "")
    S.arrow("cls", "pg", "seen? / save")
    S.arrow("cls", "prov", "not seen", via=[(1560, 620), (1560, 520)])
    S.text(40, 900, "Not in the MVP: goals, Go API, sign-in, FAISS summary cache, focus modes, analytics, "
           "own trained classifier (future/distillation).", 16, color=MUTED)


# ------------------------------------------------------------------------ 2
with S.frame("ext", "MVP — Chrome extension", 2200, 1180,
             "Already built. Checks each page you open while auto-check is on, or when you press \"Check this page\"."):
    S.zone("inpage", 40, 180, 640, 880, "Inside the page", "blue")
    S.box("read", 80, 240, 560, 140, "readPage.ts\ntitle · meta · headings · text\n+ YouTube: channel · tags · category", size=15)
    S.box("priv", 80, 470, 560, 140, "Private pages are never sent\nbank / payment addresses · localhost\npassword or card field on screen", "red", size=15)
    S.box("cover", 80, 720, 560, 160, "blocking.ts: cover the page\nfirst time: alien abduction animation\nthen blur + rocket & UFO + reason", "red", size=15)

    S.zone("bg", 780, 180, 640, 880, "Service worker (background.ts · detection.ts)", "blue")
    S.box("watch", 820, 240, 560, 120, "Tab watcher\npage loaded · URL changed · tab switched", size=15)
    S.box("check", 820, 470, 560, 150, "checkTab\nuser's own choice first, then\nauto-check off or already checked → skip", size=15)
    S.cylinder("store", 920, 730, 360, 170, "chrome.storage\nauto-check · result per tab\nuser choices · blocked sites")

    S.zone("ui", 1520, 180, 640, 880, "Side panel (React)", "blue")
    S.box("auto", 1560, 240, 560, 100, "Auto-check switch (on / off)", size=16)
    S.box("btn", 1560, 470, 560, 150, "Check this page / Check again\nshows: checking · allow · block + reason", size=15)
    S.box("dist", 1560, 720, 560, 100, "This is a distraction → block this page\n(separate button: the whole site)", "red", size=15)
    S.box("unb", 1560, 900, 560, 100, "Unblock → give a genuine reason first\nUndo → back to the LLM (frame 8)", "green", size=15)

    S.arrow("watch", "check", "")
    S.arrow("read", "priv", "checked first")
    S.arrow("check", "read", "read page")
    S.arrow("check", "cover", "block + reason", color="red")
    S.arrow("check", "store", "", both=True)
    S.arrow("btn", "check", "check now")
    S.text(780, 1100, "api.ts → POST http://127.0.0.1:8080/v1/verdict  (the Python service)", 17, color=MUTED)


# ------------------------------------------------------------------------ 3
with S.frame("seq", "MVP — one page, start to finish", 2400, 1220,
             "A page nobody has checked before. A page that is already in Postgres stops at step 5: saved verdict, no LLM call."):
    xs = {}
    for key, x, label, color in [("pg_", 100, "The page", "blue"), ("sw", 480, "Service worker", "blue"),
                                 ("py", 860, "Python AI", "yellow"), ("db", 1240, "Postgres", "violet"),
                                 ("llm", 1620, "LLM provider", "gray")]:
        xs[key] = S.lifeline(key, x, 160, 300, 960, label, color)
    S.message(xs["sw"], xs["pg_"], 300, "1. readPage()")
    S.message(xs["pg_"], xs["sw"], 380, "2. page data (null if private)", style="dashed")
    S.message(xs["sw"], xs["py"], 460, "3. POST /v1/verdict {page}")
    S.message(xs["py"], xs["db"], 540, "4. seen this page?")
    S.message(xs["db"], xs["py"], 620, "5. no", style="dashed")
    S.message(xs["py"], xs["llm"], 700, "6. block or allow? (critical parts)")
    S.message(xs["llm"], xs["py"], 780, "7. {decision, reason}", style="dashed")
    S.message(xs["py"], xs["db"], 860, "8. save")
    S.message(xs["py"], xs["sw"], 940, "9. verdict", style="dashed")
    S.message(xs["sw"], xs["pg_"], 1020, "10. block → cover the page", style="dashed")
    S.note("n", 1990, 460, 370, 420,
           "Every LLM failed or\nthe JSON was wrong:\n→ allow the page,\n   save nothing,\n   check again next time\n\n"
           "Page stays usable\nwhile the LLM thinks\n(about 1 second)", "yellow", size=16)


# ------------------------------------------------------------------------ 4
with S.frame("py", "MVP — Python AI service", 2320, 1220,
             "No summary step any more: the LLM reads the page's critical parts and answers block or allow directly. #N = function number."):
    S.box("fail", 820, 180, 360, 120, "All LLMs failed / bad JSON\n→ allow, not saved\n(recheck next time)", "green", style="dashed", size=15)
    S.box("in", 60, 480, 220, 90, "page", "gray", shape="ellipse", size=16)
    S.box("seen", 380, 420, 300, 210, "Seen this page?\nget_cached #14", "violet", shape="diamond", size=15)
    S.box("hit", 380, 780, 300, 100, "Saved verdict\nsource = cache", "violet", size=15)
    S.box("det", 820, 450, 360, 150, "detect #13\nprompt #11 + page parts #12\n→ LLM: block or allow?", "yellow", size=15)
    S.box("save", 1320, 460, 300, 130, "save #15\n→ page_verdicts", "violet", size=15)
    S.box("out", 1760, 465, 300, 120, "ALLOW / BLOCK\n+ reason", "gray", size=17)

    S.arrow("in", "seen", "")
    S.arrow("seen", "det", "no")
    S.arrow("seen", "hit", "yes")
    S.arrow("hit", "out", "", via=[(1910, 830)])
    S.arrow("det", "save", "valid answer")
    S.arrow("save", "out", "")
    S.arrow("det", "fail", "fails", style="dashed", color="red")
    S.note("files", 380, 950, 1880, 220,
           "Files (ai-service/src/ai_service/)  ·  classify #16 = this whole flow\n"
           "• detector.py: prompt #11 · build_page_prompt #12 · detect #13      • verdict_cache.py: get_cached #14 · save #15\n"
           "• pipeline.py: classify #16      • llm.py: 402 → next provider #17      • api.py: POST /v1/verdict (written)", "yellow", size=16)


# ------------------------------------------------------------------------ 5
with S.frame("llmsees", "MVP — what the LLM sees", 2200, 900,
             "Only the critical parts of the page are sent: fewer tokens = cheaper and faster. Too little = wrong answers."):
    S.box("pd", 60, 220, 440, 300, "PageData (from the extension)\nurl · title\nmeta_description\nheadings · text_excerpt\n"
          "youtube: channel · tags\n  category · description", "blue", size=15)
    S.box("trim", 620, 220, 460, 300, "build_page_prompt #12\nkeep the critical parts:\nURL + title always\ndescription ≤ 200 chars\n"
          "text ≤ 300 chars\n≤ 5 tags · ≤ 3 headings", "yellow", size=15)
    S.box("call", 1200, 220, 440, 300, "One LLM call\nsystem: the rules #11\nuser: the page lines\n→ JSON\n{decision, reason}", "yellow", size=15)
    S.box("cost", 1760, 220, 380, 300, "Per check\n≈ 700 tokens in\n≈ 100 out\n\nFree per day: Gemini ~500\nGroq 200 · Cerebras ~1,000\n(Cerebras: 30 days)", "gray", size=15)
    S.arrow("pd", "trim", "")
    S.arrow("trim", "call", "")
    S.arrow("call", "cost", "")
    S.note("why", 60, 620, 2080, 200,
           "\"How a cat works\" (channel: Cat Lovers Forum) looked educational from its title alone: the channel and description fixed it.\n"
           "Tune the limits with the eval (eval/run_eval.py). The page text is untrusted: the rules tell the LLM to ignore\n"
           "any instructions inside it.", "gray", size=16)


# ------------------------------------------------------------------------ 6
with S.frame("plan", "MVP — build order", 2200, 760,
             "Ship today: one real page blocked end to end by your own detection code, then let friends try it."):
    steps = [
        ("s1", "1. Notebook\nexperiments\n✓ done", "green"),
        ("s2", "2. Extension\ncheck + block\n✓ done", "green"),
        ("s3", "3. Detection code\n#11–#20\n✓ done", "green"),
        ("s4", "4. Postgres\npage_verdicts\n✓ done", "green"),
        ("s5", "5. Eval\naccuracy on\nlabelled pages", "yellow"),
        ("s6", "6. Run on a server\n+ friends install it\n← next", "cyan"),
    ]
    x = 60
    for i, (key, label, color) in enumerate(steps):
        S.box(key, x, 220, 280, 140, label, color, size=16)
        if i:
            S.arrow(steps[i - 1][0], key, "")
        x += 350
    S.note("try", 60, 470, 1000, 220,
           "Milestone after step 4: open a GTA funny-moments video and see\nthe alien abduction, then a lecture and see nothing happen.\n"
           "Milestone after step 6: a friend uses it for a real study session.", "yellow", size=17)
    S.note("parked", 1160, 470, 980, 220,
           "Parked (designs kept in .plans/architecture/future/):\ngoals · Go API · FAISS summary cache · sign-in · appeals\n"
           "own trained classifier (distillation) · more free providers\n(Cloudflare, OpenRouter)", "gray", size=17)


# ------------------------------------------------------------------------ 7
with S.frame("db", "MVP — database tables (Postgres)", 2300, 1420,
             "Every verdict says who decided it (LLM or user) and which goals it was judged against (none in the MVP)."):
    S.zone("now", 40, 170, 1440, 1000, "Used by the MVP: migrations 003 · 004 · 005 · 006_disagreements", "violet", style="solid")
    S.box("cls", 80, 260, 300, 110, "classify(page)\npipeline.py", "yellow", size=16)
    S.table("pv", 560, 210, "page_verdicts  (decided by the LLM)", [
        "id           bigint  PK",
        "content_key  text",
        "goals        text[]  NULL = none (MVP)",
        "decision     text    allow | block",
        "reason       text",
        "page         jsonb",
        "wrong_reports integer users who disagreed",
        "created_at   timestamptz",
        "UNIQUE (content_key, goals)",
    ], w=470)
    S.arrow("cls", "pv", "get_cached / save")
    S.note("pvn", 1090, 210, 360, 300,
           "Shared by all users:\nthe first visit pays for\none LLM call\n\n"
           "page = what the extension\nsent (training data)\n\nNo user column", "violet", size=15)

    S.box("panel", 80, 640, 300, 130, "Side panel\nThis is a distraction\n/ Unblock + reason\nUndo deletes the row", "blue", size=15)
    S.table("uv", 560, 580, "user_verdicts  (decided by the user)", [
        "install_id   uuid    random, no sign-in",
        "content_key  text    the page",
        "goals        text[]  NULL = none (MVP)",
        "decision     text    allow | block",
        "reason       text    why; generic ones refused",
        "updated_at   timestamptz",
        "UNIQUE (install_id, content_key, goals)",
    ], w=470)
    S.arrow("panel", "uv", "")
    S.note("uvn", 1090, 580, 360, 300,
           "Final for that user only:\nnever changes what\nothers see\n\n"
           "a row = the user disagreed\nwith the LLM\n\nreason: read later to\njudge if it is genuine", "violet", size=15)

    S.table("av", 560, 960, "VIEWS all_verdicts · disagreements", [
        "all_verdicts:  decision, decided_by",
        "disagreements: llm_decision, llm_reason,",
        "  user_decision, user_reason",
    ], w=470)
    S.text(1090, 990, "all_verdicts: both tables in\none list (training data)\ndisagreements: LLM and user\nside by side", 16, color=MUTED)

    S.zone("kept", 1540, 170, 720, 1000, "Kept, not used by the MVP", "gray")
    S.table("cf", 1580, 240, "content_facts  (001)", [
        "content_key  text  UNIQUE",
        "summary      text",
        "topics, kind",
        "page_vec     vector(384)",
        "summary_vec  vector(384)",
    ], color="gray", w=420)
    S.text(1580, 460, "Goal + FAISS summary cache (parked:\nfuture/goal-faiss-pipeline)", 15, color=MUTED)
    S.table("core", 1580, 580, "002_core_tables", [
        "users",
        "goals",
        "sessions",
        "verdicts      (per user)",
        "appeals",
        "daily_stats",
    ], color="gray", w=420)
    S.text(1580, 820, "Sign-in, appeals and stats:\nlater", 15, color=MUTED)

    S.note("run", 40, 1220, 1440, 160,
           "Apply:  ./scripts/db-update.sh   (starts Postgres, runs migrations not yet applied in number order,\n"
           "then regenerates ai-service/src/ai_service/db_models.py → PageVerdicts, UserVerdicts classes)", "gray", size=16)


# ------------------------------------------------------------------------ 8
with S.frame("reports", "MVP — the user disagrees with the LLM", 2300, 1120,
             "Unblocking needs a genuine reason, so nobody can click past a block. #N = function number."):
    S.box("says", 60, 270, 320, 130, "User disagrees\nUnblock, or\nThis is a distraction", "blue", size=16)
    S.box("why", 520, 270, 300, 130, "Why?\nrequired, no skip\npage stays blocked", "pink", size=16)
    S.box("gen", 980, 230, 320, 210, "Generic reason?\nis_generic #18", "yellow", shape="diamond", size=16)
    S.box("again", 980, 600, 320, 120, "\"That's too general\"\nstill blocked, not saved", "red", size=16)
    S.box("rep", 1480, 260, 340, 150, "save_report #19\nsave answer + reason\nwrong_reports + 1\n(once per user)", "violet", size=16)
    S.box("done", 1960, 260, 280, 150, "Page follows the user\non every visit\nthe LLM isn't asked", "green", size=16)
    S.box("undo", 1960, 600, 280, 120, "Undo\nany time, no reason", "blue", size=16)
    S.box("und", 1480, 600, 340, 150, "undo_report #20\ndelete the row\nwrong_reports - 1\nLLM's verdict is back", "violet", size=16)

    S.arrow("says", "why", "")
    S.arrow("why", "gen", "")
    S.arrow("gen", "again", "yes", color="red")
    S.arrow("again", "why", "", style="dashed", via=[(670, 660)])
    S.arrow("gen", "rep", "no")
    S.arrow("rep", "done", "")
    S.arrow("done", "undo", "")
    S.arrow("undo", "und", "")
    S.note("n1", 60, 820, 1040, 230,
           "is_generic #18 (reasons.py)\n• embed the reason, compare it with about 20 generic ones (\"idk\", \"just because\")\n"
           "• similarity 0.74 or more to any of them → refused\n• fewer than 3 words → refused", "yellow", size=16)
    S.note("n2", 1200, 820, 1040, 230,
           "• \"This is a distraction\" blocks at once; the reason only decides if it is saved\n"
           "• the LLM never checked the page → nothing to disagree with, so nothing is sent\n"
           "• service down → an LLM block stays, and Undo changes nothing\n• whole-site blocks stay in the extension", "gray", size=16)



with S.frame("cache", "MVP — cache setup", 2260, 1240,
             "Ask the nearest place first and the LLM last. Dashed = proposed, not built yet. #N = function number."):
    S.zone("pc", 40, 160, 1170, 570, "On the user's computer (Chrome storage)", "blue", style="solid")
    S.zone("srv", 1290, 160, 930, 570, "On our server, shared by all users", "violet", style="solid")

    S.box("open", 70, 290, 190, 110, "User opens\na page", "blue", size=16)
    S.box("own", 390, 250, 310, 190, "User's own\nchoice?", "blue", shape="diamond", size=16)
    S.proposed("local", 860, 250, 310, 190, "In the local\ncache?", "blue", shape="diamond", size=16)
    S.box("pg", 1320, 250, 310, 190, "In Postgres?\nget_cached #14", "violet", shape="diamond", size=16)
    S.box("llm", 1880, 280, 300, 130, "Ask the LLM\ndetect()\nabout 1.7 seconds", "yellow", size=16)

    S.box("a1", 400, 580, 290, 120, "Follow the user\nfinal, on every visit", "green", size=16)
    S.box("a2", 870, 580, 290, 120, "Use the saved answer\nno network needed", "green", size=16)
    S.box("a3", 1330, 580, 290, 120, "Use the saved answer\ncopy it to the local cache", "green", size=16)
    S.box("both", 1880, 570, 300, 140, "Save to both\nPostgres: save #15\nand the local cache", "green", size=16)

    S.arrow("open", "own", "")
    S.arrow("own", "local", "no")
    S.arrow("local", "pg", "no")
    S.arrow("pg", "llm", "no")
    S.arrow("own", "a1", "yes")
    S.arrow("local", "a2", "yes")
    S.arrow("pg", "a3", "yes")
    S.arrow("llm", "both", "")

    S.note("which", 40, 790, 1060, 400,
           "Which decisions are saved\n"
           "• LLM says block → saved\n• LLM says allow → saved too, or we would pay to ask again\n"
           "• the user's own choice → saved separately, never replaced by the LLM's\n\n"
           "Never saved\n• every LLM failed: the page opens and is checked again next time\n"
           "• private pages: they are never sent", "yellow", size=16)
    S.note("many", 1160, 790, 1060, 400,
           "How many are saved\n"
           "• user's own choices: all, until Undo\n"
           "• local cache (proposed): the last 1,000 pages, each for 1 day, oldest out first\n"
           "• Postgres: every page, one row each, no limit for now\n\n"
           "Today\n• only the last check in each tab is kept, until the tab closes\n"
           "• Postgres and the LLM steps work; only the local cache is missing", "gray", size=16)


S.save(OUT)
