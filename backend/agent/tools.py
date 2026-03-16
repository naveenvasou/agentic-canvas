from typing import List, Optional
from langchain_core.tools import tool
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlalchemy import text
from database import engine
from models import CanvasItem
from services.embeddings import embedding_service
from uuid import UUID

async def get_db_session() -> AsyncSession:
    async_session = sessionmaker(
        engine, class_=AsyncSession, expire_on_commit=False
    )
    async with async_session() as session:
        return session

@tool
async def search_canvas(query: str, workspace_id: str) -> str:
    """
    Search the canvas for relevant content (documents, videos, web pages) using semantic search.
    Use this to find information before answering questions.
    """
    try:
        # Generate embedding for query
        query_embedding = await embedding_service.embed_text(query)
        embedding_str = '[' + ','.join(str(x) for x in query_embedding) + ']'
        
        async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
        async with async_session() as session:
            # Raw SQL for pgvector search
            sql = f"""
                SELECT 
                    ce.chunk_text,
                    COALESCE(ci.title, ce.source_type) as source_type,
                    1 - (ce.embedding <=> '{embedding_str}'::vector) as similarity
                FROM content_embedding ce
                LEFT JOIN canvas_item ci ON ce.canvas_item_id = ci.id
                WHERE ce.workspace_id = '{workspace_id}'::uuid
                ORDER BY ce.embedding <=> '{embedding_str}'::vector
                LIMIT 5
            """
            result = await session.execute(text(sql))
            rows = result.fetchall()
            
            if not rows:
                return "No relevant content found."
            
            results = []
            for row in rows:
                results.append(f"[Source: {row[1]}]\n{row[0]}")
            
            return "\n\n---\n\n".join(results)
            
    except Exception as e:
        return f"Error searching canvas: {str(e)}"

@tool
async def create_artifact(title: str, content: str, artifact_type: str, workspace_id: str) -> str:
    """
    Create a new artifact (document/note/code) on the canvas.
    artifact_type options: 'markdown', 'code', 'mermaid'.
    Use this when the user asks to generate a document, plan, or code snippet.
    """
    try:
        # Validate type
        if artifact_type not in ['markdown', 'code', 'mermaid']:
            return "Error: artifact_type must be 'markdown', 'code', or 'mermaid'."

        async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)
        async with async_session() as session:
            # Create item
            item = CanvasItem(
                workspace_id=UUID(workspace_id),
                type="ARTIFACT",
                title=title,
                content=content,
                # Random position near center-ish (placeholder)
                position_x=100.0, 
                position_y=100.0,
                meta={
                    "artifactType": artifact_type,
                    "version": "1.0"
                }
            )
            session.add(item)
            await session.commit()
            return f"Successfully created artifact '{title}' (Type: {artifact_type})."
            
    except Exception as e:
        return f"Error creating artifact: {str(e)}"

tools = [search_canvas, create_artifact]
