from typing import Optional, List, Dict, Any
from uuid import UUID, uuid4
from sqlmodel import SQLModel, Field, Relationship
from datetime import datetime
from sqlalchemy import Column, JSON, Text
from pgvector.sqlalchemy import Vector


class Workspace(SQLModel, table=True):
    """A Workspace represents a single Canvas."""
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    title: str = Field(default="Untitled Workspace", index=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    items: List["CanvasItem"] = Relationship(back_populates="workspace", sa_relationship_kwargs={"cascade": "all, delete-orphan"})
    chat_history: List["ChatMessage"] = Relationship(back_populates="workspace", sa_relationship_kwargs={"cascade": "all, delete-orphan"})
    embeddings: List["ContentEmbedding"] = Relationship(back_populates="workspace", sa_relationship_kwargs={"cascade": "all, delete-orphan"})


class CanvasItem(SQLModel, table=True):
    """A CanvasItem represents a node on the Canvas (Context, Artifact, Chat, ActionLog)."""
    __tablename__ = "canvas_item"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    workspace_id: UUID = Field(foreign_key="workspace.id", index=True)
    
    type: str = Field(index=True)  # CONTEXT, ARTIFACT, CHAT, ACTION_LOG
    title: Optional[str] = Field(default=None)
    content: Optional[str] = Field(default=None, sa_column=Column(Text))  # Use Text for large content
    
    # Spatial data
    position_x: float = Field(default=0.0)
    position_y: float = Field(default=0.0)
    width: Optional[float] = Field(default=None)
    height: Optional[float] = Field(default=None)
    
    # Flexible metadata (isCollapsed, role, actionType, fileUrl, etc.)
    meta: Optional[Dict[str, Any]] = Field(default={}, sa_column=Column(JSON))

    workspace: Workspace = Relationship(back_populates="items")
    embeddings: List["ContentEmbedding"] = Relationship(back_populates="canvas_item", sa_relationship_kwargs={"cascade": "all, delete-orphan"})


class ChatMessage(SQLModel, table=True):
    """A ChatMessage represents a single message in the workspace chat history."""
    __tablename__ = "chat_message"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    workspace_id: UUID = Field(foreign_key="workspace.id", index=True)
    
    role: str = Field(index=True)  # 'user' or 'model'
    content: str = Field(sa_column=Column(Text))
    created_at: datetime = Field(default_factory=datetime.utcnow)

    workspace: Workspace = Relationship(back_populates="chat_history")


class ContentEmbedding(SQLModel, table=True):
    """
    Stores vector embeddings for content chunks.
    Enables semantic search across workspace context.
    """
    __tablename__ = "content_embedding"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    workspace_id: UUID = Field(foreign_key="workspace.id", index=True)
    canvas_item_id: Optional[UUID] = Field(foreign_key="canvas_item.id", index=True, default=None)
    
    # The text chunk that was embedded
    chunk_text: str = Field(sa_column=Column(Text))
    chunk_index: int = Field(default=0)  # Position in original document
    
    # Vector embedding (768 dimensions for Gemini text-embedding-004)
    embedding: List[float] = Field(sa_column=Column(Vector(768)))
    
    # Metadata
    source_type: str = Field(default="text")  # pdf, web, youtube, text
    created_at: datetime = Field(default_factory=datetime.utcnow)

    workspace: Workspace = Relationship(back_populates="embeddings")
    canvas_item: Optional[CanvasItem] = Relationship(back_populates="embeddings")
