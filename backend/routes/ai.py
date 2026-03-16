from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional
import os
from google import genai
from google.genai import types
from dotenv import load_dotenv
from sqlalchemy.ext.asyncio import AsyncSession
from sqlmodel import select
from uuid import UUID
from datetime import datetime

from database import get_session
from models import ChatMessage
from agent.graph import graph
from langchain_core.messages import HumanMessage, AIMessage, SystemMessage

load_dotenv()

router = APIRouter(prefix="/ai", tags=["ai"])

class ChatRequest(BaseModel):
    workspace_id: str
    message: str
    context: Optional[str] = ""

class AIResponse(BaseModel):
    content: str
    should_reload: bool = False
    
class ChatHistoryItem(BaseModel):
    id: UUID
    role: str
    content: str
    created_at: datetime

@router.get("/history/{workspace_id}", response_model=List[ChatHistoryItem])
async def get_history(workspace_id: UUID, session: AsyncSession = Depends(get_session)):
    result = await session.execute(
        select(ChatMessage)
        .where(ChatMessage.workspace_id == workspace_id)
        .order_by(ChatMessage.created_at.asc())
    )
    messages = result.scalars().all()
    return messages

@router.post("/chat", response_model=AIResponse)
async def chat_message(
    request: ChatRequest,
    session: AsyncSession = Depends(get_session)
):
    """
    Agentic Chat Endpoint.
    Uses LangGraph to reason and perform actions (search, create artifacts).
    """
    # 1. Fetch History
    result = await session.execute(
        select(ChatMessage)
        .where(ChatMessage.workspace_id == request.workspace_id)
        .order_by(ChatMessage.created_at.asc())
    )
    history_msgs = result.scalars().all()
    
    # 2. Convert history to LangChain format
    messages = []
    for msg in history_msgs:
        if msg.role == "user":
            messages.append(HumanMessage(content=msg.content))
        else:
            messages.append(AIMessage(content=msg.content))
            
    # 3. Inject Context (from Frontend RAG) as a System hint
    # This helps the agent answer immediately without needing to call search for everything
    if request.context:
        context_hint = f"""
Relevant context provided by the system:
---
{request.context}
---
Use this context if relevant, otherwise use your tools to search for more information.
"""
        # We append this to the user's message or add as a system message
        messages.append(SystemMessage(content=context_hint))

    # 4. Add current user message
    messages.append(HumanMessage(content=request.message))
    
    try:
        # 5. Invoke Agent
        # Used ainvoke for async execution
        result = await graph.ainvoke({
            "messages": messages,
            "workspace_id": request.workspace_id
        })
        
        # 6. Extract final response - handle LangChain content format
        final_message = result["messages"][-1]
        
        # LangChain can return content as string or list of content blocks
        raw_content = final_message.content
        if isinstance(raw_content, list):
            # Extract text from content blocks
            text_parts = []
            for block in raw_content:
                if isinstance(block, dict) and 'text' in block:
                    text_parts.append(block['text'])
                elif isinstance(block, str):
                    text_parts.append(block)
            response_content = "\n".join(text_parts)
        else:
            response_content = str(raw_content)
        
        # 7. Save to DB
        # User message
        user_msg = ChatMessage(
            workspace_id=UUID(request.workspace_id),
            role="user",
            content=request.message
        )
        session.add(user_msg)
        
        # Agent response
        agent_msg = ChatMessage(
            workspace_id=UUID(request.workspace_id),
            role="model",
            content=response_content
        )
        session.add(agent_msg)
        await session.commit()
        
        # Check if agent used tools (especially create_artifact)
        # If so, tell frontend to reload canvas
        tool_was_used = any(
            hasattr(msg, 'tool_calls') and msg.tool_calls 
            for msg in result["messages"]
        )
        
        return AIResponse(content=response_content, should_reload=tool_was_used)

    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
