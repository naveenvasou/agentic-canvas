import axios from 'axios';

const API_URL = 'http://localhost:8080';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// --- Workspace Service ---
export const workspaceService = {
    getAll: async () => {
        const response = await api.get('/workspaces/');
        return response.data;
    },
    getOne: async (id: string) => {
        const response = await api.get(`/workspaces/${id}`);
        return response.data;
    },
    create: async (title: string = 'Untitled Workspace') => {
        const response = await api.post('/workspaces/', { title });
        return response.data;
    },
    getItems: async (workspaceId: string) => {
        const response = await api.get(`/workspaces/${workspaceId}/items`);
        return response.data;
    },
    createItem: async (workspaceId: string, item: any) => {
        const response = await api.post(`/workspaces/${workspaceId}/items`, item);
        return response.data;
    },
    updateItem: async (itemId: string, updates: any) => {
        const response = await api.put(`/workspaces/items/${itemId}`, updates);
        return response.data;
    },
    deleteItem: async (itemId: string) => {
        const response = await api.delete(`/workspaces/items/${itemId}`);
        return response.data;
    }
};

// --- AI Service ---
// --- AI Service ---
export const aiService = {
    generate: async (prompt: string, context: string, workspaceId: string) => {
        const response = await api.post('/ai/chat', { message: prompt, context, workspace_id: workspaceId });
        return response.data;
    },
    getHistory: async (workspaceId: string) => {
        const response = await api.get(`/ai/history/${workspaceId}`);
        return response.data;
    }
};

// --- File Service ---
export const fileService = {
    upload: async (file: File) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await api.post('/files/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    }
};

// --- Ingestion Service ---
export interface IngestResponse {
    item_id: string;
    title: string;
    content_preview: string;
    chunks_embedded: number;
    source_type: string;
}

export interface SearchResult {
    chunk_text: string;
    canvas_item_id: string | null;
    source_type: string;
    similarity: number;
}

export const ingestionService = {
    // Ingest URL (website or YouTube)
    ingestUrl: async (
        url: string,
        workspaceId: string,
        position?: { x: number; y: number }
    ): Promise<IngestResponse> => {
        const response = await api.post('/ingest/url', {
            url,
            workspace_id: workspaceId,
            position_x: position?.x ?? 0,
            position_y: position?.y ?? 0,
        });
        return response.data;
    },

    // Ingest text content directly
    ingestText: async (
        text: string,
        workspaceId: string,
        position?: { x: number; y: number }
    ): Promise<IngestResponse> => {
        const response = await api.post('/ingest/text', {
            text,
            title: 'Note',
            workspace_id: workspaceId,
            position_x: position?.x ?? 0,
            position_y: position?.y ?? 0,
        });
        return response.data;
    },

    // Ingest file with text extraction
    ingestFile: async (
        file: File,
        workspaceId: string,
        position?: { x: number; y: number }
    ): Promise<IngestResponse> => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('workspace_id', workspaceId);
        formData.append('position_x', String(position?.x ?? 0));
        formData.append('position_y', String(position?.y ?? 0));

        const response = await api.post('/ingest/file', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // Semantic search across workspace
    search: async (
        query: string,
        workspaceId: string,
        limit: number = 5
    ): Promise<SearchResult[]> => {
        const response = await api.post('/ingest/search', {
            query,
            workspace_id: workspaceId,
            limit,
        });
        return response.data;
    },
};

export default api;
