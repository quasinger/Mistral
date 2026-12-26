from typing import Any

from cdi_pilot.schemas import ClarificationAnswer
from fastapi import APIRouter

from api import pilot_service
from api.pilot_deps import SessionDep
from api.pilot_security import ActorDep

router = APIRouter(tags=["pilot-clarifications"])


@router.post("/{clarification_id}/answer", operation_id="pilot_answer_clarification")
async def answer_clarification(clarification_id: int, payload: ClarificationAnswer, session: SessionDep, actor: ActorDep) -> dict[str, Any]:
    return await pilot_service.answer_clarification(session, actor, clarification_id, payload.answer)
