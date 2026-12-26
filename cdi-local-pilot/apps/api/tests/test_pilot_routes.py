import asyncio
from itertools import count

import pytest
from db.models import SQLModel
from fastapi.testclient import TestClient
from sqlalchemy import event
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from api.pilot_deps import get_runner, get_session
from conftest import build_app
from test_pilot_service import FakeRunner, complete_form


@pytest.fixture
def pilot_client(tmp_path):
    engine = create_async_engine(f"sqlite+aiosqlite:///{tmp_path / 'pilot.db'}")
    numbers = count(1)

    @event.listens_for(engine.sync_engine, "connect")
    def register_nextval(dbapi_connection, _connection_record):
        dbapi_connection.create_function("nextval", 1, lambda _name: next(numbers))

    async def prepare():
        async with engine.begin() as connection:
            await connection.run_sync(SQLModel.metadata.create_all)

    asyncio.run(prepare())
    maker = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
    app = build_app()

    async def override_session():
        async with maker() as session:
            yield session

    app.dependency_overrides[get_session] = override_session
    app.dependency_overrides[get_runner] = lambda: FakeRunner()
    with TestClient(app) as client:
        yield client
    asyncio.run(engine.dispose())


def headers(role: str = "author") -> dict[str, str]:
    return {"X-Pilot-Role": role, "X-Pilot-Actor": f"{role}-http"}


def test_pilot_routes_require_local_demo_actor(pilot_client: TestClient) -> None:
    response = pilot_client.get("/api/v1/demands")
    assert response.status_code == 401


def test_pilot_http_create_and_list(pilot_client: TestClient) -> None:
    response = pilot_client.post(
        "/api/v1/demands",
        headers=headers(),
        json={"title": "HTTP Demand", "form_data": complete_form("HTTP Demand")},
    )
    assert response.status_code == 201, response.text
    created = response.json()
    assert created["demand_number"] == "D-00001"
    listed = pilot_client.get("/api/v1/demands", headers=headers("portfolio"))
    assert listed.status_code == 200, listed.text
    assert listed.json()[0]["title"] == "HTTP Demand"


def test_pilot_http_role_is_enforced(pilot_client: TestClient) -> None:
    created = pilot_client.post(
        "/api/v1/demands",
        headers=headers(),
        json={"title": "HTTP Demand", "form_data": complete_form("HTTP Demand")},
    ).json()
    response = pilot_client.post(f"/api/v1/demands/{created['id']}/assess", headers=headers("author"))
    assert response.status_code == 403
