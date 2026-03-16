"""
Ingestion API Routes
Handles content upload, extraction, and embedding.
"""
from fastapi import APIRouter, HTTPException, Depends, UploadFile, File, Form
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text
from typing import Optional, List
from uuid import UUID
from pydantic import BaseModel

from database import get_session
from models import CanvasItem, ContentEmbedding
from services.storage import storage
from services.ingestion import ingestion_service, ExtractedContent
from services.embeddings import embedding_service

router = APIRouter(prefix="/ingest", tags=["ingestion"])


class IngestURLRequest(BaseModel):
    url: str
    workspace_id: str
    position_x: float = 0.0
    position_y: float = 0.0


class IngestResponse(BaseModel):
    item_id: str
    title: str
    content_preview: str
    chunks_embedded: int
    source_type: str


class SearchRequest(BaseModel):
    query: str
    workspace_id: str
    limit: int = 5


class IngestTextRequest(BaseModel):
    text: str
    title: str = "Note"
    workspace_id: str
    position_x: float = 0.0
    position_y: float = 0.0


class SearchResult(BaseModel):
    chunk_text: str
    canvas_item_id: Optional[str]
    source_type: str
    similarity: float


@router.post("/url", response_model=IngestResponse)
async def ingest_url(
    request: IngestURLRequest,
    session: AsyncSession = Depends(get_session)
):
    """
    Ingest content from a URL (website or YouTube).
    Extracts text, creates canvas item, and generates embeddings.
    """
    try:
        # Extract content
        extracted = await ingestion_service.ingest(request.url)
        source_type = ingestion_service.get_extractor_name(request.url) or "web"
        
        # Determine type and metadata based on source
        item_type = "WEB"
        file_type = "link"
        extra_meta = {}
        
        if "YouTube" in source_type:
            item_type = "YOUTUBE"
            file_type = "video"
            # Extract video ID from URL
            import re
            video_match = re.search(r'(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})', request.url)
            if video_match:
                extra_meta["videoId"] = video_match.group(1)
        
        # Create canvas item
        item = CanvasItem(
            workspace_id=UUID(request.workspace_id),
            type=item_type,
            title=extracted.title or request.url,
            content=extracted.text[:10000],  # Store first 10k chars
            position_x=request.position_x,
            position_y=request.position_y,
            meta={
                "url": request.url,
                "fileType": file_type,
                "sourceType": source_type,
                **extra_meta,
                **extracted.metadata
            }
        )
        session.add(item)
        await session.flush()  # Get the ID
        
        # Create embeddings for chunks
        chunks = embedding_service.chunk_text(extracted.text)
        chunks_embedded = 0
        
        for i, chunk in enumerate(chunks):
            try:
                embedding = await embedding_service.embed_text(chunk)
                
                emb_record = ContentEmbedding(
                    workspace_id=UUID(request.workspace_id),
                    canvas_item_id=item.id,
                    chunk_text=chunk,
                    chunk_index=i,
                    embedding=embedding,
                    source_type=source_type.lower().replace("extractor", ""),
                )
                session.add(emb_record)
                chunks_embedded += 1
            except Exception as e:
                print(f"Failed to embed chunk {i}: {e}")
                continue
        
        await session.commit()
        
        return IngestResponse(
            item_id=str(item.id),
            title=extracted.title or request.url,
            content_preview=extracted.text[:200] + "...",
            chunks_embedded=chunks_embedded,
            source_type=source_type,
        )
        
    except Exception as e:
        await session.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/text", response_model=IngestResponse)
async def ingest_text(
    request: IngestTextRequest,
    session: AsyncSession = Depends(get_session)
):
    """
    Ingest raw text content.
    Creates canvas item (DOCUMENT) and generates embeddings.
    """
    try:
        # Create canvas item
        item = CanvasItem(
            workspace_id=UUID(request.workspace_id),
            type="DOCUMENT",
            title=request.title,
            content=request.text[:10000],  # Store first 10k chars
            position_x=request.position_x,
            position_y=request.position_y,
            meta={
                "fileType": "text",
                "sourceType": "user_input",
                "length": len(request.text)
            }
        )
        session.add(item)
        await session.flush()  # Get the ID
        
        # Create embeddings for chunks
        chunks = embedding_service.chunk_text(request.text)
        chunks_embedded = 0
        
        for i, chunk in enumerate(chunks):
            try:
                embedding = await embedding_service.embed_text(chunk)
                
                emb_record = ContentEmbedding(
                    workspace_id=UUID(request.workspace_id),
                    canvas_item_id=item.id,
                    chunk_text=chunk,
                    chunk_index=i,
                    embedding=embedding,
                    source_type="text",
                )
                session.add(emb_record)
                chunks_embedded += 1
            except Exception as e:
                print(f"Failed to embed chunk {i}: {e}")
                continue
        
        await session.commit()
        
        return IngestResponse(
            item_id=str(item.id),
            title=item.title,
            content_preview=request.text[:200] + "...",
            chunks_embedded=chunks_embedded,
            source_type="text",
        )
        
    except Exception as e:
        await session.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/file", response_model=IngestResponse)
async def ingest_file(
    file: UploadFile = File(...),
    workspace_id: str = Form(...),
    position_x: float = Form(0.0),
    position_y: float = Form(0.0),
    session: AsyncSession = Depends(get_session)
):
    """
    Ingest content from an uploaded file.
    Saves file, extracts text, creates canvas item, and generates embeddings.
    """
    try:
        # Save file to storage
        stored = await storage.save(file, workspace_id=workspace_id)
        
        # Get file path for extraction
        file_path = f"uploads/{stored.key}"
        
        # Try to extract content
        extracted: Optional[ExtractedContent] = None
        source_type = "file"
        
        try:
            extracted = await ingestion_service.ingest(file_path, stored.content_type)
            source_type = ingestion_service.get_extractor_name(file_path, stored.content_type) or "file"
        except Exception as e:
            # If extraction fails, just store basic file info
            print(f"Extraction failed: {e}")
            extracted = ExtractedContent(
                text=f"File uploaded: {stored.original_name}",
                title=stored.original_name,
                metadata={}
            )
        
        # Determine file type for frontend
        file_type = stored.content_type.split("/")[0]
        if "pdf" in stored.content_type.lower():
            file_type = "pdf"
        
        # Create canvas item
        item = CanvasItem(
            workspace_id=UUID(workspace_id),
            type="CONTEXT",
            title=extracted.title or stored.original_name,
            content=extracted.text[:10000] if extracted else "File uploaded",
            position_x=position_x,
            position_y=position_y,
            meta={
                "url": f"http://localhost:8080{stored.url}",
                "fileType": file_type,
                "fileSize": stored.size,
                "contentType": stored.content_type,
                "sourceType": source_type,
                **extracted.metadata
            }
        )
        session.add(item)
        await session.flush()
        
        # Create embeddings for chunks (only if we extracted text)
        chunks_embedded = 0
        if extracted and len(extracted.text) > 50:
            chunks = embedding_service.chunk_text(extracted.text)
            
            for i, chunk in enumerate(chunks):
                try:
                    embedding = await embedding_service.embed_text(chunk)
                    
                    emb_record = ContentEmbedding(
                        workspace_id=UUID(workspace_id),
                        canvas_item_id=item.id,
                        chunk_text=chunk,
                        chunk_index=i,
                        embedding=embedding,
                        source_type=source_type.lower().replace("extractor", ""),
                    )
                    session.add(emb_record)
                    chunks_embedded += 1
                except Exception as e:
                    print(f"Failed to embed chunk {i}: {e}")
                    continue
        
        await session.commit()
        
        return IngestResponse(
            item_id=str(item.id),
            title=extracted.title or stored.original_name,
            content_preview=(extracted.text[:200] + "...") if extracted else "File uploaded",
            chunks_embedded=chunks_embedded,
            source_type=source_type,
        )
        
    except Exception as e:
        await session.rollback()
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/search", response_model=List[SearchResult])
async def semantic_search(
    request: SearchRequest,
    session: AsyncSession = Depends(get_session)
):
    """
    Perform semantic search across workspace content.
    Uses vector similarity to find relevant chunks.
    """
    try:
        # Generate embedding for query
        query_embedding = await embedding_service.embed_text(request.query)
        
        # Format embedding as pgvector expects: '[0.1,0.2,...]'
        embedding_str = '[' + ','.join(str(x) for x in query_embedding) + ']'
        
        # Use raw connection for pgvector query (asyncpg compatible)
        raw_conn = await session.connection()
        
        # Build query with string formatting for the vector (safe since it's our generated embedding)
        # We join with canvas_item to get the actual title instead of just "web" or "youtube"
        sql = f"""
            SELECT 
                ce.chunk_text,
                ce.canvas_item_id::text,
                COALESCE(ci.title, ce.source_type) as source_type,
                1 - (ce.embedding <=> '{embedding_str}'::vector) as similarity
            FROM content_embedding ce
            LEFT JOIN canvas_item ci ON ce.canvas_item_id = ci.id
            WHERE ce.workspace_id = '{request.workspace_id}'::uuid
            ORDER BY ce.embedding <=> '{embedding_str}'::vector
            LIMIT {request.limit}
        """
        
        result = await raw_conn.execute(text(sql))
        rows = result.fetchall()
        
        return [
            SearchResult(
                chunk_text=row[0],
                canvas_item_id=row[1],
                source_type=row[2],
                similarity=float(row[3])
            )
            for row in rows
        ]
        
    except Exception as e:
        import traceback
        print(f"Search error: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
