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
export const aiService = {
    generate: async (prompt: string, context: string) => {
        const response = await api.post('/ai/generate', { prompt, context });
        return response.data;
    }
};

export default api;
