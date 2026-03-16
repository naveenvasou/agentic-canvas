/**
 * useIngestion - Hook for handling file and URL ingestion
 */
import { useCallback } from 'react';
import { useReactFlow } from '@xyflow/react';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { ingestionService, workspaceService } from '../services/api';

// URL detection utilities
export const isYouTubeUrl = (url: string): boolean => {
    return /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/.test(url);
};

export const extractYouTubeVideoId = (url: string): string | null => {
    const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    return match ? match[1] : null;
};

export const isValidUrl = (text: string): boolean => {
    try {
        const url = new URL(text);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
};

interface UseIngestionOptions {
    workspaceId: string;
}

export function useIngestion({ workspaceId }: UseIngestionOptions) {
    const { screenToFlowPosition } = useReactFlow();
    const queryClient = useQueryClient();

    // Invalidate canvas query to trigger reload
    const reloadCanvas = useCallback(() => {
        queryClient.invalidateQueries({ queryKey: ['workspaceItems', workspaceId] });
    }, [queryClient, workspaceId]);

    // Get center position of viewport for new nodes
    const getCenterPosition = useCallback(() => {
        return screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
    }, [screenToFlowPosition]);

    // Handle URL ingestion with fallbacks
    const ingestUrl = useCallback(async (url: string, position?: { x: number; y: number }) => {
        const pos = position || getCenterPosition();

        try {
            const result = await ingestionService.ingestUrl(url, workspaceId, pos);
            console.log(`Ingested URL: ${result.title}, ${result.chunks_embedded} chunks embedded`);
            toast.success('URL ingested successfully');
            reloadCanvas();
        } catch (err) {
            console.error('URL ingestion failed:', err);
            toast.error('URL ingestion failed, trying fallback...');

            // Fallback: If it's a YouTube URL, create a visual node even if ingestion failed
            if (isYouTubeUrl(url)) {
                const videoId = extractYouTubeVideoId(url);
                try {
                    await workspaceService.createItem(workspaceId, {
                        type: 'YOUTUBE',
                        title: 'YouTube Video',
                        content: 'Transcript unavailable.',
                        position_x: pos.x,
                        position_y: pos.y,
                        meta: { url, videoId, fileType: 'video' }
                    });
                    reloadCanvas();
                } catch (e) {
                    console.error('Fallback YouTube creation failed:', e);
                }
                return;
            }

            // Fallback: create a simple web node with just the URL
            try {
                await workspaceService.createItem(workspaceId, {
                    type: 'WEB',
                    title: new URL(url).hostname,
                    content: 'Failed to fetch content.',
                    position_x: pos.x,
                    position_y: pos.y,
                    meta: { url, fileType: 'link' }
                });
                reloadCanvas();
            } catch (e) {
                console.error('Fallback creation failed:', e);
            }
        }
    }, [workspaceId, getCenterPosition, reloadCanvas]);

    // Handle file uploads
    const ingestFile = useCallback(async (file: File, position?: { x: number; y: number }) => {
        try {
            const result = await ingestionService.ingestFile(file, workspaceId, position);
            console.log(`Ingested: ${result.title}, ${result.chunks_embedded} chunks embedded`);
            toast.success(`Uploaded ${file.name}`);
            reloadCanvas();
        } catch (err) {
            console.error('Ingestion failed:', err);
            toast.error(`Failed to upload ${file.name}`);
        }
    }, [workspaceId, reloadCanvas]);

    // Create a text note (Document Node)
    const createTextNote = useCallback(async (content: string, position?: { x: number; y: number }) => {
        const pos = position || getCenterPosition();
        try {
            await ingestionService.ingestText(content, workspaceId, pos);
            toast.success('Note created');
            reloadCanvas();
        } catch (err) {
            console.error('Failed to create note:', err);
            toast.error('Failed to create note');
        }
    }, [workspaceId, getCenterPosition, reloadCanvas]);

    return {
        ingestUrl,
        ingestFile,
        createTextNote,
        reloadCanvas,
        getCenterPosition,
        isValidUrl,
        isYouTubeUrl,
    };
}
