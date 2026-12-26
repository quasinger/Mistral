from typing import Any

from cdi_pilot.api_schemas import ExportConfirmation
from fastapi import APIRouter, HTTPException
from sqlalchemy import select

from api.pilot_deps import SessionDep
from api.pilot_security import ActorDep, require_role
from api import pilot_service
from db.models.pilot import FactoryExport

router = APIRouter(tags=["pilot-exports"])


@router.get("/{export_id}", operation_id="pilot_get_export")
async def get_export(export_id: int, session: SessionDep, actor: ActorDep) -> dict[str, Any]:
    require_role(actor, "portfolio", "demand_manager")
    export = await session.get(FactoryExport, export_id)
    if export is None:
        raise HTTPException(status_code=404, detail="Factory-Export nicht gefunden")
    return {
        "id": export.id,
        "demand_id": export.demand_id,
        "export_key": export.export_key,
        "status": export.status,
        "payload": export.payload,
        "created_at": export.created_at.isoformat(),
        "confirmed_at": export.confirmed_at.isoformat() if export.confirmed_at else None,
    }


@router.post("/{export_id}/confirm", operation_id="pilot_confirm_export")
async def confirm_export(export_id: int, payload: ExportConfirmation, session: SessionDep, actor: ActorDep) -> dict[str, Any]:
    return await pilot_service.confirm_export(session, actor, export_id, payload.note)
