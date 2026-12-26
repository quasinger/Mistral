from typing import Any

from cdi_pilot.api_schemas import PriorityAssessRequest, SimilarityCandidatesRequest, SimilarityCreate
from cdi_pilot.schemas import SimilarityDecision
from fastapi import APIRouter

from api import pilot_service
from api.pilot_deps import RunnerDep, SessionDep
from api.pilot_security import ActorDep

router = APIRouter(tags=["pilot-portfolio"])


@router.get("/priority", operation_id="pilot_list_priority")
async def list_priority(session: SessionDep, actor: ActorDep) -> list[dict[str, Any]]:
    return await pilot_service.list_priority(session, actor)


@router.post("/demands/{demand_id}/priority/assess", operation_id="pilot_assess_priority", status_code=201)
async def assess_priority(demand_id: str, payload: PriorityAssessRequest, session: SessionDep, runner: RunnerDep, actor: ActorDep) -> dict[str, Any]:
    return await pilot_service.assess_priority(session, runner, actor, demand_id, payload.weights)


@router.post("/similarity/assess", operation_id="pilot_assess_similarity", status_code=201)
async def assess_similarity(payload: SimilarityCreate, session: SessionDep, runner: RunnerDep, actor: ActorDep) -> dict[str, Any]:
    return await pilot_service.assess_similarity(session, runner, actor, payload.left_demand_id, payload.right_demand_id)


@router.post("/similarity/candidates", operation_id="pilot_assess_similarity_candidates", status_code=201)
async def assess_similarity_candidates(payload: SimilarityCandidatesRequest, session: SessionDep, runner: RunnerDep, actor: ActorDep) -> list[dict[str, Any]]:
    return await pilot_service.assess_similarity_candidates(
        session, runner, actor, payload.max_candidates, payload.threshold
    )


@router.post("/similarity/{suggestion_id}/decision", operation_id="pilot_decide_similarity")
async def decide_similarity(suggestion_id: int, payload: SimilarityDecision, session: SessionDep, actor: ActorDep) -> dict[str, Any]:
    return await pilot_service.decide_similarity(session, actor, suggestion_id, payload)
