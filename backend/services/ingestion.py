"""
Content Ingestion Service
Extracts text from various content types: PDF, Web, YouTube, etc.
"""
from abc import ABC, abstractmethod
from typing import Optional
from pydantic import BaseModel
import os


class ExtractedContent(BaseModel):
    """Result of content extraction."""
    text: str
    title: Optional[str] = None
    metadata: dict = {}


class ContentExtractor(ABC):
    """Abstract base for content extractors."""
    
    @abstractmethod
    async def extract(self, source: str) -> ExtractedContent:
        """Extract text content from source (file path or URL)."""
        pass

    @abstractmethod
    def can_handle(self, source: str, content_type: Optional[str] = None) -> bool:
        """Check if this extractor can handle the given source."""
        pass


class PDFExtractor(ContentExtractor):
    """Extract text from PDF files."""
    
    async def extract(self, source: str) -> ExtractedContent:
        from pypdf import PdfReader
        
        reader = PdfReader(source)
        text_parts = []
        
        for page in reader.pages:
            text = page.extract_text()
            if text:
                text_parts.append(text)
        
        full_text = "\n\n".join(text_parts)
        
        # Get metadata
        metadata = {}
        if reader.metadata:
            metadata = {
                "author": reader.metadata.get("/Author"),
                "title": reader.metadata.get("/Title"),
                "pages": len(reader.pages),
            }
        
        return ExtractedContent(
            text=full_text,
            title=metadata.get("title") or os.path.basename(source),
            metadata=metadata
        )
    
    def can_handle(self, source: str, content_type: Optional[str] = None) -> bool:
        if content_type and "pdf" in content_type.lower():
            return True
        return source.lower().endswith(".pdf")


class WebExtractor(ContentExtractor):
    """Extract text content from web pages."""
    
    async def extract(self, source: str) -> ExtractedContent:
        import requests
        from bs4 import BeautifulSoup
        
        headers = {
            "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"
        }
        
        response = requests.get(source, headers=headers, timeout=30)
        response.raise_for_status()
        
        soup = BeautifulSoup(response.text, "html.parser")
        
        # Remove script and style elements
        for element in soup(["script", "style", "nav", "footer", "header"]):
            element.decompose()
        
        # Get title
        title = soup.title.string if soup.title else source
        
        # Get main content (try common content containers)
        main_content = (
            soup.find("main") or 
            soup.find("article") or 
            soup.find(class_="content") or
            soup.find(id="content") or
            soup.body
        )
        
        text = main_content.get_text(separator="\n", strip=True) if main_content else ""
        
        # Clean up excessive whitespace
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        text = "\n".join(lines)
        
        return ExtractedContent(
            text=text[:50000],  # Limit size
            title=title,
            metadata={"url": source, "length": len(text)}
        )
    
    def can_handle(self, source: str, content_type: Optional[str] = None) -> bool:
        return source.startswith("http://") or source.startswith("https://")


class YouTubeExtractor(ContentExtractor):
    """Extract transcripts from YouTube videos."""
    
    def _extract_video_id(self, url: str) -> Optional[str]:
        """Extract video ID from various YouTube URL formats."""
        import re
        patterns = [
            r'(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})',
        ]
        for pattern in patterns:
            match = re.search(pattern, url)
            if match:
                return match.group(1)
        return None
    
    async def extract(self, source: str) -> ExtractedContent:
        from youtube_transcript_api import YouTubeTranscriptApi
        
        video_id = self._extract_video_id(source)
        if not video_id:
            raise ValueError(f"Could not extract video ID from: {source}")
        
        # Try to get transcript using v1.2.x API
        try:
            # New API: must instantiate first, then call fetch
            api = YouTubeTranscriptApi()
            transcript_data = api.fetch(video_id)
            language = 'auto'
        except Exception as e:
            print(f"YouTube transcript extraction failed for {video_id}: {e}")
            raise ValueError(f"Could not get transcript: {str(e)}")
        
        # Combine transcript segments - FetchedTranscript is iterable
        text_parts = [segment.text for segment in transcript_data]
        
        full_text = " ".join(text_parts)
        
        print(f"YouTube transcript extracted: {len(full_text)} chars")
        
        return ExtractedContent(
            text=full_text,
            title=f"YouTube Video: {video_id}",
            metadata={
                "video_id": video_id,
                "url": source,
                "language": language,
            }
        )
    
    def can_handle(self, source: str, content_type: Optional[str] = None) -> bool:
        return "youtube.com" in source or "youtu.be" in source


class PlainTextExtractor(ContentExtractor):
    """Extract text from plain text files."""
    
    async def extract(self, source: str) -> ExtractedContent:
        with open(source, "r", encoding="utf-8", errors="ignore") as f:
            text = f.read()
        
        return ExtractedContent(
            text=text,
            title=os.path.basename(source),
            metadata={"path": source, "size": len(text)}
        )
    
    def can_handle(self, source: str, content_type: Optional[str] = None) -> bool:
        if content_type and "text" in content_type.lower():
            return True
        text_extensions = [".txt", ".md", ".csv", ".json", ".xml", ".html", ".py", ".js", ".ts"]
        return any(source.lower().endswith(ext) for ext in text_extensions)


# --- Ingestion Factory ---
class ContentIngestionService:
    """
    Factory service that routes content to appropriate extractors.
    """
    
    def __init__(self):
        self.extractors: list[ContentExtractor] = [
            YouTubeExtractor(),  # Check YouTube first (before generic web)
            PDFExtractor(),
            WebExtractor(),
            PlainTextExtractor(),  # Fallback for text files
        ]
    
    async def ingest(self, source: str, content_type: Optional[str] = None) -> ExtractedContent:
        """
        Ingest content from a source (file path or URL).
        Automatically selects the appropriate extractor.
        """
        for extractor in self.extractors:
            if extractor.can_handle(source, content_type):
                return await extractor.extract(source)
        
        raise ValueError(f"No extractor available for: {source}")
    
    def get_extractor_name(self, source: str, content_type: Optional[str] = None) -> Optional[str]:
        """Get the name of the extractor that would handle this source."""
        for extractor in self.extractors:
            if extractor.can_handle(source, content_type):
                return extractor.__class__.__name__
        return None


# Singleton instance
ingestion_service = ContentIngestionService()
