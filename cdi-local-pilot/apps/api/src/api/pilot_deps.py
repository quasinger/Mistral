from collections.abc import AsyncGenerator
from typing import Annotated

from cdi_pilot.runner import PilotRunner
from db import get_session_maker
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from api.pilot_runner import build_runner


async def get_session() -> AsyncGenerator[AsyncSession, None]:
    async with get_session_maker()() as session:
        yield session


SessionDep = Annotated[AsyncSession, Depends(get_session)]


def get_runner() -> PilotRunner:
    return build_runner()


RunnerDep = Annotated[PilotRunner, Depends(get_runner)]
