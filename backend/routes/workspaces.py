from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID
from pydantic import BaseModel
from datetime import datetime

from database import get_session
from models import Workspace, CanvasItem

router = APIRouter(prefix="/workspaces", tags=["workspaces"])

# --- Pydantic Schemas for Request/Response ---
class WorkspaceCreate(BaseModel):
    title: str = "Untitled Workspace"

class WorkspaceRead(BaseModel):
    id: UUID
    title: str
    created_at: datetime
    updated_at: datetime

class CanvasItemCreate(BaseModel):
    type: str
    title: str | None = None
    content: str | None = None
    position_x: float = 0.0
    position_y: float = 0.0
    width: float | None = None
    height: float | None = None
    meta: dict | None = {}

class CanvasItemUpdate(BaseModel):
    title: str | None = None
    content: str | None = None
    position_x: float | None = None
    position_y: float | None = None
    width: float | None = None
    height: float | None = None
    meta: dict | None = None

class CanvasItemRead(BaseModel):
    id: UUID
    workspace_id: UUID
    type: str
    title: str | None
    content: str | None
    position_x: float
    position_y: float
    width: float | None
    height: float | None
    meta: dict | None

# --- Workspace Endpoints ---
@router.post("/", response_model=WorkspaceRead)
async def create_workspace(payload: WorkspaceCreate, session: AsyncSession = Depends(get_session)):
    workspace = Workspace(title=payload.title)
    session.add(workspace)
    await session.commit()
    await session.refresh(workspace)
    return workspace

@router.get("/", response_model=List[WorkspaceRead])
async def list_workspaces(session: AsyncSession = Depends(get_session)):
    result = await session.execute(select(Workspace).order_by(Workspace.updated_at.desc()))
    return result.scalars().all()

@router.get("/{workspace_id}", response_model=WorkspaceRead)
async def get_workspace(workspace_id: UUID, session: AsyncSession = Depends(get_session)):
    workspace = await session.get(Workspace, workspace_id)
    if not workspace:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return workspace

# --- CanvasItem Endpoints ---
@router.get("/{workspace_id}/items", response_model=List[CanvasItemRead])
async def get_workspace_items(workspace_id: UUID, session: AsyncSession = Depends(get_session)):
    result = await session.execute(select(CanvasItem).where(CanvasItem.workspace_id == workspace_id))
    return result.scalars().all()

@router.post("/{workspace_id}/items", response_model=CanvasItemRead)
async def create_item(workspace_id: UUID, payload: CanvasItemCreate, session: AsyncSession = Depends(get_session)):
    item = CanvasItem(
        workspace_id=workspace_id,
        type=payload.type,
        title=payload.title,
        content=payload.content,
        position_x=payload.position_x,
        position_y=payload.position_y,
        width=payload.width,
        height=payload.height,
        meta=payload.meta
    )
    session.add(item)
    await session.commit()
    await session.refresh(item)
    return item

@router.put("/items/{item_id}", response_model=CanvasItemRead)
async def update_item(item_id: UUID, payload: CanvasItemUpdate, session: AsyncSession = Depends(get_session)):
    item = await session.get(CanvasItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="CanvasItem not found")
    
    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(item, key, value)
        
    session.add(item)
    await session.commit()
    await session.refresh(item)
    return item

@router.delete("/items/{item_id}")
async def delete_item(item_id: UUID, session: AsyncSession = Depends(get_session)):
    item = await session.get(CanvasItem, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="CanvasItem not found")
    await session.delete(item)
    await session.commit()
    return {"ok": True}
