from typing import Any

from cdi_pilot.api_schemas import ClarificationCreate, DemandCreate, ExportCreate, VersionCreate
from cdi_pilot.schemas import HumanDecision, PriorityConfirmation
from fastapi import APIRouter

from api.pilot_deps import RunnerDep, SessionDep
from api.pilot_security import ActorDep
from api import pilot_service

router = APIRouter(tags=["pilot-demands"])


@router.get("", operation_id="pilot_list_demands")
async def list_demands(session: SessionDep, actor: ActorDep) -> list[dict[str, Any]]:
    return await pilot_service.list_demands(session, actor)


@router.post("", operation_id="pilot_create_demand", status_code=201)
async def create_demand(payload: DemandCreate, session: SessionDep, actor: ActorDep) -> dict[str, Any]:
    return await pilot_service.create_demand(session, actor, payload.title, payload.form_data)


@router.get("/{demand_id}", operation_id="pilot_get_demand")
async def get_demand(demand_id: str, session: SessionDep, actor: ActorDep) -> dict[str, Any]:
    return await pilot_service.get_demand_detail(session, actor, demand_id)


@router.post("/{demand_id}/versions", operation_id="pilot_add_version", status_code=201)
async def add_version(demand_id: str, payload: VersionCreate, session: SessionDep, actor: ActorDep) -> dict[str, Any]:
    return await pilot_service.add_version(session, actor, demand_id, payload.form_data)


@router.post("/{demand_id}/assess", operation_id="pilot_assess_quality", status_code=201)
async def assess_quality(demand_id: str, session: SessionDep, runner: RunnerDep, actor: ActorDep) -> dict[str, Any]:
    return await pilot_service.assess_quality(session, runner, actor, demand_id)


@router.post("/{demand_id}/clarifications", operation_id="pilot_create_clarification", status_code=201)
async def create_clarification(demand_id: str, payload: ClarificationCreate, session: SessionDep, actor: ActorDep) -> dict[str, Any]:
    return await pilot_service.create_clarification(
        session, actor, demand_id, payload.field_name, payload.question, payload.assessment_id
    )


@router.post("/{demand_id}/decision", operation_id="pilot_decide_demand")
async def decide_demand(demand_id: str, payload: HumanDecision, session: SessionDep, actor: ActorDep) -> dict[str, Any]:
    return await pilot_service.decide_demand(session, actor, demand_id, payload)


@router.post("/{demand_id}/priority/confirm", operation_id="pilot_confirm_priority")
async def confirm_priority(demand_id: str, payload: PriorityConfirmation, session: SessionDep, actor: ActorDep) -> dict[str, Any]:
    return await pilot_service.confirm_priority(session, actor, demand_id, payload)


@router.post("/{demand_id}/export", operation_id="pilot_create_export", status_code=201)
async def create_export(demand_id: str, payload: ExportCreate, session: SessionDep, actor: ActorDep) -> dict[str, Any]:
    return await pilot_service.create_export(session, actor, demand_id, payload.idempotency_key)
