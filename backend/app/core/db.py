"""資料庫連線與 session 依賴（AD-5）。

`get_session` 只 yield、不自動 commit：一個請求就是一個交易，由 router 在
使用案例成功後明確呼叫 `session.commit()`；沒有 commit 的寫入會在 session
關閉時回滾。service 與 repository 一律不得 commit 或 rollback。

同時進行的資料庫請求數不超過連線池大小（`db_slot`）。同步端點與 `get_session`
的收尾共用 AnyIO 的 40 條執行緒；若讓請求在執行緒裡等連線，執行緒會被等待者占滿，
持有連線的請求反而沒有執行緒可以歸還連線，整個服務卡到逾時才逐批恢復
（`scripts/load/README.md`〈發現〉第 1 點）。所以超出的請求改在事件迴圈上排隊，不占執行緒。
"""

import asyncio
from collections.abc import AsyncGenerator, Generator
from typing import Annotated

from fastapi import Depends, HTTPException
from sqlmodel import Session, create_engine

from app.core.config import settings

engine = create_engine(
    str(settings.DATABASE_URL),
    pool_pre_ping=True,
    pool_size=settings.DB_POOL_SIZE,
    max_overflow=0,
)

_slots = asyncio.Semaphore(settings.DB_POOL_SIZE)


async def db_slot() -> AsyncGenerator[None]:
    """取得一個資料庫名額；名額數等於連線池大小，拿到名額就一定有連線可用。

    排隊超過 `DB_SLOT_TIMEOUT_SECONDS` 回 503，請求還沒有碰到資料庫，可以安全重送。
    """
    try:
        async with asyncio.timeout(settings.DB_SLOT_TIMEOUT_SECONDS):
            await _slots.acquire()
    except TimeoutError:
        raise HTTPException(
            status_code=503,
            detail={"code": "SERVER_BUSY", "message": "目前使用人數過多，請稍後再試"},
            headers={"Retry-After": "5"},
        ) from None
    try:
        yield
    finally:
        _slots.release()


def get_session(_slot: Annotated[None, Depends(db_slot)]) -> Generator[Session]:
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]
