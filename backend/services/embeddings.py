"""
Embedding Service using Google Gemini
Generates vector embeddings for semantic search.
"""
from typing import List
import os
from google import genai
from dotenv import load_dotenv

load_dotenv()


class EmbeddingService:
    """
    Service for generating text embeddings using Gemini.
    """
    
    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")
        if not api_key:
            raise ValueError("GEMINI_API_KEY not set")
        
        self.client = genai.Client(api_key=api_key)
        self.model = "models/text-embedding-004"  # Gemini's embedding model
        self.dimension = 768  # Default dimension for text-embedding-004
    
    async def embed_text(self, text: str) -> List[float]:
        """Generate embedding for a single text."""
        # Truncate if too long (embedding models have limits)
        max_chars = 25000
        if len(text) > max_chars:
            text = text[:max_chars]
        
        result = self.client.models.embed_content(
            model=self.model,
            contents=text,
        )
        
        return result.embeddings[0].values
    
    async def embed_texts(self, texts: List[str]) -> List[List[float]]:
        """Generate embeddings for multiple texts."""
        embeddings = []
        for text in texts:
            emb = await self.embed_text(text)
            embeddings.append(emb)
        return embeddings
    
    def chunk_text(self, text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
        """
        Split text into overlapping chunks for embedding.
        Useful for long documents.
        """
        if len(text) <= chunk_size:
            return [text]
        
        chunks = []
        start = 0
        
        while start < len(text):
            end = start + chunk_size
            
            # Try to break at sentence boundary
            if end < len(text):
                # Look for sentence end (.!?) within last 200 chars of chunk
                search_start = max(end - 200, start)
                for i in range(end, search_start, -1):
                    if text[i] in '.!?\n':
                        end = i + 1
                        break
            
            chunk = text[start:end].strip()
            if chunk:
                chunks.append(chunk)
            
            start = end - overlap
        
        return chunks


# Singleton instance
embedding_service = EmbeddingService()
