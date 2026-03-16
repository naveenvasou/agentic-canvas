"""
File upload routes using the StorageProvider abstraction.
"""
from fastapi import APIRouter, UploadFile, File, HTTPException, Query
from typing import Optional

from services.storage import storage, StoredFile

router = APIRouter(prefix="/files", tags=["files"])


@router.post("/upload", response_model=StoredFile)
async def upload_file(
    file: UploadFile = File(...),
    workspace_id: Optional[str] = Query(None, description="Optional workspace ID for organization")
):
    """
    Upload a file to storage.
    Files are stored in workspace-specific directories when workspace_id is provided.
    """
    try:
        result = await storage.save(file, workspace_id=workspace_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")


@router.delete("/{key:path}")
async def delete_file(key: str):
    """Delete a file by its storage key."""
    success = await storage.delete(key)
    if not success:
        raise HTTPException(status_code=404, detail="File not found")
    return {"status": "deleted", "key": key}
