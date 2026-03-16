"""
Storage Provider abstraction with Local filesystem implementation.
Easily swappable for S3/GCS in production.
"""
from abc import ABC, abstractmethod
from pathlib import Path
from uuid import uuid4
import os
import shutil
from fastapi import UploadFile
from pydantic import BaseModel
from typing import Optional


class StoredFile(BaseModel):
    """Result of a file storage operation."""
    key: str  # Unique identifier for retrieval
    url: str  # Public-accessible URL
    original_name: str
    content_type: str
    size: int


class StorageProvider(ABC):
    """Abstract base for all storage backends."""
    
    @abstractmethod
    async def save(self, file: UploadFile, workspace_id: Optional[str] = None) -> StoredFile:
        """Save a file to storage. Returns metadata including retrieval URL."""
        pass
    
    @abstractmethod
    async def delete(self, key: str) -> bool:
        """Delete a file by its key. Returns True if successful."""
        pass
    
    @abstractmethod
    def get_url(self, key: str) -> str:
        """Get the public URL for a stored file."""
        pass


class LocalStorageProvider(StorageProvider):
    """
    Local filesystem storage provider.
    Files are stored in `base_dir/{workspace_id}/{uuid}.{ext}`
    """
    
    def __init__(self, base_dir: str = "uploads", base_url: str = "/static/uploads"):
        self.base_dir = Path(base_dir)
        self.base_url = base_url
        self.base_dir.mkdir(parents=True, exist_ok=True)
    
    async def save(self, file: UploadFile, workspace_id: Optional[str] = None) -> StoredFile:
        # Create workspace-specific directory if provided
        if workspace_id:
            target_dir = self.base_dir / workspace_id
        else:
            target_dir = self.base_dir
        target_dir.mkdir(parents=True, exist_ok=True)
        
        # Generate unique filename
        file_ext = Path(file.filename).suffix if file.filename else ""
        unique_name = f"{uuid4()}{file_ext}"
        file_path = target_dir / unique_name
        
        # Save file to disk
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Calculate key (relative path from base_dir)
        key = str(file_path.relative_to(self.base_dir))
        
        return StoredFile(
            key=key,
            url=f"{self.base_url}/{key}",
            original_name=file.filename or unique_name,
            content_type=file.content_type or "application/octet-stream",
            size=os.path.getsize(file_path)
        )
    
    async def delete(self, key: str) -> bool:
        file_path = self.base_dir / key
        if file_path.exists():
            file_path.unlink()
            return True
        return False
    
    def get_url(self, key: str) -> str:
        return f"{self.base_url}/{key}"


# --- Factory Pattern for Provider Selection ---
def get_storage_provider() -> StorageProvider:
    """
    Factory function to get the configured storage provider.
    Change this to return S3StorageProvider() when migrating to cloud.
    """
    provider_type = os.getenv("STORAGE_PROVIDER", "local")
    
    if provider_type == "local":
        return LocalStorageProvider()
    # Future: 
    # elif provider_type == "s3":
    #     return S3StorageProvider(bucket=os.getenv("S3_BUCKET"))
    else:
        raise ValueError(f"Unknown storage provider: {provider_type}")


# Singleton instance for dependency injection
storage = get_storage_provider()
