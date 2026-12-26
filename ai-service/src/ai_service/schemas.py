"""Data shapes that flow through the pipeline.

PageData  (from the extension) -> Verdict (allow or block, and why)

ContentFacts is used by describer.py, which the detection notebook still uses.
"""

from typing import Literal

from pydantic import BaseModel, Field


class YouTubeData(BaseModel):
    video_id: str
    channel: str = ""
    tags: list[str] = Field(default_factory=list)
    category: str = ""
    description: str = ""


class PageData(BaseModel):
    """What the content script extracts from the page (spec §5.4, step 2)."""

    url: str
    title: str = ""
    meta_description: str = ""
    headings: list[str] = Field(default_factory=list)
    text_excerpt: str = ""
    youtube: YouTubeData | None = None


ContentKind = Literal["educational", "entertainment", "news", "tool", "social", "other"]


class ContentFacts(BaseModel):
    """A short, user-independent description of the content (spec §5.5)."""

    summary: str  # e.g. "Minecraft survival gameplay, casual entertainment"
    topics: list[str]
    kind: ContentKind


class Verdict(BaseModel):
    decision: Literal["allow", "block"]
    reason: str
    # Which step made the call:
    #   llm        an LLM just decided (detector.detect)
    #   cache      an LLM decided earlier; reused from Postgres (verdict_cache)
    #   fallback   no LLM provider answered, so the page is allowed and rechecked later
    source: Literal["llm", "cache", "fallback"]
