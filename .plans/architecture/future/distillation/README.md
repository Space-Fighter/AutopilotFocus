# Parked: learning a cheap classifier from the LLM (distillation)

Planned on 2026-12-18, after the MVP. The MVP ships with the LLM as the only classifier.
This plan adds a system that learns from the LLM's answers and from user feedback, and tests a
small trained model next to the LLM, without letting it block anything until it's proven.

## The idea

```
                     ┌──────────── MAIN PATH (decides) ────────────┐
page ─► cache? ─► LLM classifier ─► BLOCK / ALLOW ─► user
                     │                          │
                     ▼ save page + LLM label    ▼ "I wasn't distracted" / "this is a distraction"
              ┌──────────────── Postgres: labelled pages ────────────────┐
              │ LLM labels (many, a bit noisy) + user feedback (few, trusted) │
              └───────────────────────────┬──────────────────────────────┘
                                          ▼ every so often
                       TRAINING SYSTEM: embed → train → score on test set
                                          ▼
                       SHADOW MODE: the model also predicts on live pages,
                       never blocks; log how often it agrees with the LLM
```

Later, once the model agrees with the LLM often enough: a **cascade**. The model decides confident
pages (probability above ~0.9 or below ~0.1) and only unsure pages go to the LLM, which cuts cost and delay.

## Rules

1. **The test set is sacred:** 30-50+ pages labelled by hand, never used for training.
2. **User feedback wins:** a user's correction replaces the LLM's label for that page.
3. **Save the full page text, not just the label,** so the model can be retrained with better features.

## Build order (after the MVP)

1. Save every LLM answer with the page text to Postgres (`verdicts`, `content_facts`).
2. Feedback buttons in the extension write labels (`appeals`).
3. Training notebook: load labels → embed (bge-small, `embedder.py`) → logistic regression
   (scikit-learn) → score on the test set.
4. Shadow mode in `ai-service`: the model predicts on live pages, only logged.
5. Retrain every so often; keep model versions; watch for drift.
6. Cascade, once shadow mode shows the model is good enough.

Needs a few hundred labelled pages before training is worth it.

## Concepts this teaches

| Part | Concept |
|---|---|
| LLM classifier | Prompting, structured output, fallback providers |
| Saving every answer | Logging, building a dataset |
| LLM labels as training data | Distillation, synthetic labels |
| User feedback overrides LLM labels | Human-in-the-loop, noisy vs trusted labels |
| Hand-labelled test set | Evaluation, train/test split, data leakage |
| Training on embeddings | Embeddings as features, logistic regression, thresholds |
| Model predicts but doesn't act | Shadow mode, safe rollout |
| Retraining | Retraining pipelines, model versions, drift |
| LLM only for unsure pages | Cascades, cost and latency |

## Why not FAISS nearest-neighbour voting

Tried in `ai-service/notebooks/detection.ipynb` (step 6). Comparing a page summary with labelled
examples only matches topics, so it misses "same topic, different purpose". A trained model learns which
directions in the embedding mean "distraction" and generalises better.
