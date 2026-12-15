"""資料庫名額（core/db.py 的 `db_slot`）：大量同時請求不會卡死，排隊逾時回 503。

壓力測試曾發現：同時請求超過 40 條執行緒時，等連線的請求占滿執行緒，持有連線的請求
無法歸還連線，所有 API 卡 30 秒後回 500。這裡以遠超過執行緒數的同時請求重現那個條件。
"""

import asyncio
import time

import httpx
import pytest
from fastapi import FastAPI
from sqlmodel import text

from app.core import db
from app.core.config import settings
from app.core.db import SessionDep

REQUESTS = 200  # 執行緒池（40）的 5 倍


def _app() -> FastAPI:
    app = FastAPI()

    @app.get("/query")
    def query(session: SessionDep) -> int:
        session.execute(text("SELECT pg_sleep(0.02)"))
        return 1

    return app


def _get_many(app: FastAPI, count: int) -> list[httpx.Response]:
    async def run() -> list[httpx.Response]:
        transport = httpx.ASGITransport(app=app)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://test", timeout=60
        ) as client:
            return await asyncio.gather(*(client.get("/query") for _ in range(count)))

    return asyncio.run(run())


@pytest.fixture(autouse=True)
def _fresh_slots(monkeypatch: pytest.MonkeyPatch) -> None:
    # Semaphore 第一次需要等待時會綁定事件迴圈，每個測試各用一個新的
    monkeypatch.setattr(db, "_slots", asyncio.Semaphore(settings.DB_POOL_SIZE))


def test_burst_larger_than_thread_pool_all_succeed() -> None:
    started = time.monotonic()

    responses = _get_many(_app(), REQUESTS)

    assert [r.status_code for r in responses] == [200] * REQUESTS
    # 卡死時至少要等連線池逾時 30 秒
    assert time.monotonic() - started < 15
    assert db.engine.pool.checkedout() == 0  # type: ignore[attr-defined]


def test_waiting_too_long_returns_503_and_releases_slots(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(db, "_slots", asyncio.Semaphore(0))
    monkeypatch.setattr(settings, "DB_SLOT_TIMEOUT_SECONDS", 0.05)

    [response] = _get_many(_app(), 1)

    assert response.status_code == 503
    assert response.json()["detail"]["code"] == "SERVER_BUSY"
    assert response.headers["Retry-After"] == "5"
    assert db._slots._value == 0  # 沒拿到名額就不能歸還


def test_slot_released_when_endpoint_fails(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(db, "_slots", asyncio.Semaphore(1))
    app = FastAPI()

    @app.get("/query")
    def fail(session: SessionDep) -> None:
        raise RuntimeError("boom")

    async def run() -> None:
        transport = httpx.ASGITransport(app=app, raise_app_exceptions=False)
        async with httpx.AsyncClient(
            transport=transport, base_url="http://test"
        ) as client:
            for _ in range(3):
                assert (await client.get("/query")).status_code == 500

    asyncio.run(run())
    assert db._slots._value == 1
