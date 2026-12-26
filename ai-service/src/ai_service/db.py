"""Postgres connection.

The tables are created by the SQL files in db/migrations/ at the repo root, never from Python:
this module only connects. Run the migrations before starting the service (db/README.md).
"""

from sqlalchemy import Engine
from sqlalchemy.exc import OperationalError
from sqlmodel import Session, create_engine

from .config import Settings


def make_engine(settings: Settings) -> Engine:
    # An Engine holds a pool of open connections; create it once at startup and reuse it.
    # pool_pre_ping checks a connection is still alive before using it (Docker restarts, Neon sleep).
    # connect_timeout: give up after 3 seconds when Postgres is off, instead of leaving the user waiting.
    return create_engine(settings.database_url, pool_pre_ping=True, connect_args={"connect_timeout": 3})


def check_connection(engine: Engine) -> None:
    """Stop with a clear message if Postgres can't be reached."""
    try:
        engine.connect().close()
    except OperationalError as error:
        raise RuntimeError(
            "Can't reach Postgres. Start Docker Desktop, then run `docker compose up -d` in the project folder."
        ) from error


def new_session(engine: Engine) -> Session:
    # A Session is one unit of work: queries + changes, then commit. Use it in a `with` block.
    return Session(engine)
