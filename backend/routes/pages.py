from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import List
from uuid import UUID

from database import get_session
from models import Page, Block

router = APIRouter(prefix="/pages", tags=["pages"])

@router.post("/", response_model=Page)
async def create_page(page: Page, session: AsyncSession = Depends(get_session)):
    session.add(page)
    await session.commit()
    await session.refresh(page)
    return page

@router.get("/", response_model=List[Page])
async def get_pages(session: AsyncSession = Depends(get_session)):
    result = await session.execute(select(Page).order_by(Page.updated_at.desc()))
    return result.scalars().all()

@router.get("/{page_id}", response_model=Page)
async def get_page(page_id: UUID, session: AsyncSession = Depends(get_session)):
    page = await session.get(Page, page_id)
    if not page:
        raise HTTPException(status_code=404, detail="Page not found")
    return page

@router.get("/{page_id}/blocks", response_model=List[Block])
async def get_page_blocks(page_id: UUID, session: AsyncSession = Depends(get_session)):
    result = await session.execute(select(Block).where(Block.page_id == page_id))
    return result.scalars().all() # In a real app we might sort by order

@router.post("/{page_id}/blocks", response_model=Block)
async def create_block(page_id: UUID, block: Block, session: AsyncSession = Depends(get_session)):
    block.page_id = page_id
    session.add(block)
    await session.commit()
    await session.refresh(block)
    return block

@router.put("/blocks/{block_id}", response_model=Block)
async def update_block(block_id: UUID, block_update: Block, session: AsyncSession = Depends(get_session)):
    db_block = await session.get(Block, block_id)
    if not db_block:
        raise HTTPException(status_code=404, detail="Block not found")
    
    block_data = block_update.model_dump(exclude_unset=True)
    for key, value in block_data.items():
        setattr(db_block, key, value)
        
    session.add(db_block)
    await session.commit()
    await session.refresh(db_block)
    return db_block

@router.delete("/blocks/{block_id}")
async def delete_block(block_id: UUID, session: AsyncSession = Depends(get_session)):
    block = await session.get(Block, block_id)
    if not block:
        raise HTTPException(status_code=404, detail="Block not found")
    await session.delete(block)
    await session.commit()
    return {"ok": True}
