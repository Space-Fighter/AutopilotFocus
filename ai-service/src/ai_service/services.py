"""Everything the pipeline needs, built once at startup and passed around as one object."""

from dataclasses import dataclass

from sqlalchemy import Engine

from .config import Settings, get_settings, load_providers
from .db import make_engine
from .embedder import Embedder
from .llm import ProviderChain


@dataclass
class Services:
    settings: Settings
    llm: ProviderChain
    engine: Engine
    embedder: Embedder  # compares a user's reason with generic ones (reasons.py)


def build_services(settings: Settings | None = None) -> Services:
    settings = settings or get_settings()
    return Services(
        settings=settings,
        llm=ProviderChain(load_providers(settings.providers_file), settings.llm_timeout_s),
        engine=make_engine(settings),
        embedder=Embedder(settings.embedding_model),  # slow to load, so once at startup
    )
