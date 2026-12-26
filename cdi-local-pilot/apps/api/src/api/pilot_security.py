from typing import Annotated, Literal

from fastapi import Depends, HTTPException, Request
from pydantic import BaseModel


class PilotActor(BaseModel):
    role: Literal["author", "demand_manager", "portfolio"]
    actor_id: str


async def require_actor(request: Request) -> PilotActor:
    role = request.headers.get("X-Pilot-Role", "")
    actor_id = request.headers.get("X-Pilot-Actor", "").strip()
    if role not in {"author", "demand_manager", "portfolio"} or not actor_id:
        raise HTTPException(
            status_code=401,
            detail="Lokale Demo-Anmeldung erforderlich: X-Pilot-Role und X-Pilot-Actor setzen.",
        )
    actor = PilotActor(role=role, actor_id=actor_id)
    request.state.pilot_actor = actor
    return actor


def get_actor(request: Request) -> PilotActor:
    actor = getattr(request.state, "pilot_actor", None)
    if actor is None:
        raise HTTPException(status_code=401, detail="Lokale Demo-Anmeldung fehlt")
    return actor


ActorDep = Annotated[PilotActor, Depends(get_actor)]


def require_role(actor: PilotActor, *roles: str) -> None:
    if actor.role not in roles:
        raise HTTPException(status_code=403, detail="Diese lokale Demo-Rolle darf diese Aktion nicht ausführen")
