from __future__ import annotations
from typing import List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from fastapi import HTTPException, status
from app.models.todo import TodoItem
from app.schemas.todo import TodoCreate, TodoUpdate


async def get_todos(db: AsyncSession, owner_id: int) -> List[TodoItem]:
    result = await db.execute(
        select(TodoItem)
        .where(TodoItem.owner_id == owner_id)
        .order_by(TodoItem.created_at.desc())
    )
    return list(result.scalars().all())


async def create_todo(data: TodoCreate, db: AsyncSession, owner_id: int) -> TodoItem:
    item = TodoItem(**data.model_dump(), owner_id=owner_id)
    db.add(item)
    await db.commit()
    await db.refresh(item)
    return item


async def update_todo(
    todo_id: int, data: TodoUpdate, db: AsyncSession, owner_id: int
) -> TodoItem:
    result = await db.execute(
        select(TodoItem).where(TodoItem.id == todo_id, TodoItem.owner_id == owner_id)
    )
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found")
    for field, value in data.model_dump(exclude_unset=True).items():
        setattr(item, field, value)
    await db.commit()
    await db.refresh(item)
    return item


async def delete_todo(todo_id: int, db: AsyncSession, owner_id: int) -> None:
    result = await db.execute(
        select(TodoItem).where(TodoItem.id == todo_id, TodoItem.owner_id == owner_id)
    )
    item = result.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found")
    await db.delete(item)
    await db.commit()
