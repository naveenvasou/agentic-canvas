/**
 * useChat - Hook for chat messages and RAG integration
 */
import { useState, useCallback } from 'react';
import { Node } from '@xyflow/react';
import { toast } from 'sonner';
import { ingestionService, aiService } from '../services/api';
import { ChatMessage } from '../types';

interface UseChatOptions {
    workspaceId: string;
    nodes: Node[];
    onReloadCanvas: () => void;
}

export function useChat({ workspaceId, nodes, onReloadCanvas }: UseChatOptions) {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [isThinking, setIsThinking] = useState(false);

    const sendMessage = useCallback(async (message: string) => {
        setIsThinking(true);

        // Add user message immediately
        const userMsg: ChatMessage = {
            id: `user-${Date.now()}`,
            role: 'user',
            content: message,
            created_at: new Date().toISOString(),
        };
        setMessages(prev => [...prev, userMsg]);

        try {
            // RAG: Search for relevant context using semantic search
            let contextContent = '';
            let sourcesUsed: string[] = [];

            try {
                const searchResults = await ingestionService.search(message, workspaceId, 5);

                if (searchResults.length > 0) {
                    contextContent = searchResults
                        .map((r, i) => `[Source ${i + 1} - ${r.source_type}]\n${r.chunk_text}`)
                        .join('\n\n---\n\n');

                    sourcesUsed = searchResults.map(r => r.source_type);
                    console.log(`RAG: Found ${searchResults.length} relevant chunks from: ${sourcesUsed.join(', ')}`);
                }
            } catch (searchError) {
                console.warn('Semantic search failed, falling back to node content:', searchError);
            }

            // Fallback: If no search results, use node content
            if (!contextContent) {
                contextContent = nodes
                    .filter((n) => ['context', 'web', 'youtube'].includes(n.type || ''))
                    .slice(0, 3)
                    .map((n: any) => `[${n.data.title}]\n${n.data.content?.slice(0, 500) || ''}`)
                    .join('\n\n---\n\n');
            }

            const response = await aiService.generate(message, contextContent, workspaceId);

            const agentMsg: ChatMessage = {
                id: `agent-${Date.now()}`,
                role: 'model',
                content: response.content,
                created_at: new Date().toISOString(),
                sources: sourcesUsed
            };
            setMessages(prev => [...prev, agentMsg]);

            // If agent created artifacts, reload canvas
            if (response.should_reload) {
                onReloadCanvas();
                toast.success('Agent created new content on canvas!');
            }
        } catch (err) {
            console.error('Chat failed:', err);
            toast.error('Failed to send message');
        } finally {
            setIsThinking(false);
        }
    }, [workspaceId, nodes, onReloadCanvas]);

    const clearMessages = useCallback(() => {
        setMessages([]);
    }, []);

    return {
        messages,
        isThinking,
        sendMessage,
        clearMessages,
    };
}
