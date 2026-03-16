import React, { useState, useCallback, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import Canvas from '../components/Canvas/Canvas';
import CanvasItemWrapper from '../components/Canvas/CanvasItemWrapper';
import ContextBlock from '../components/blocks/ContextBlock';
import ArtifactBlock from '../components/blocks/ArtifactBlock';
import ActionLogBlock from '../components/blocks/ActionLogBlock';
import ChatPanel from '../components/UI/ChatPanel';
import Toolbar from '../components/UI/Toolbar';
import { generateAgentResponse } from '../services/geminiService';
import { workspaceService } from '../services/api';
import { CanvasItem, BlockType, InteractionMode, Viewport, Position } from '../types';

// Helper to convert backend item to frontend CanvasItem
const mapBackendItem = (item: any): CanvasItem => ({
    id: item.id,
    type: item.type as BlockType,
    position: { x: item.position_x, y: item.position_y },
    title: item.title,
    content: item.content,
    isCollapsed: item.meta?.isCollapsed ?? false,
    meta: item.meta || {}
});

// Helper to convert frontend CanvasItem to backend payload
const mapToBackendItem = (item: CanvasItem) => ({
    type: item.type,
    title: item.title,
    content: item.content,
    position_x: item.position.x,
    position_y: item.position.y,
    meta: { ...item.meta, isCollapsed: item.isCollapsed }
});

const WorkspacePage: React.FC = () => {
    const { workspaceId } = useParams<{ workspaceId: string }>();
    const [items, setItems] = useState<CanvasItem[]>([]);
    const [isThinking, setIsThinking] = useState(false);
    const [viewport, setViewport] = useState<Viewport>({ x: 0, y: 0, scale: 1 });
    const [interactionMode, setInteractionMode] = useState<InteractionMode>(InteractionMode.SELECT);
    const [isLoading, setIsLoading] = useState(true);

    // Load workspace items on mount
    useEffect(() => {
        if (!workspaceId) return;
        loadItems();
    }, [workspaceId]);

    const loadItems = async () => {
        if (!workspaceId) return;
        setIsLoading(true);
        try {
            const backendItems = await workspaceService.getItems(workspaceId);
            setItems(backendItems.map(mapBackendItem));
        } catch (err) {
            console.error("Failed to load workspace items:", err);
        } finally {
            setIsLoading(false);
        }
    };

    // Filter items for different views
    const canvasItems = items.filter(i => i.type !== BlockType.CHAT);
    const chatItems = items.filter(i => i.type === BlockType.CHAT);

    const handleSendMessage = async (message: string) => {
        setIsThinking(true);
        const artifact = items.find(i => i.type === BlockType.ARTIFACT);

        // 1. Add User Chat Block
        const userChatId = `chat-user-${Date.now()}`;
        const userChat: CanvasItem = {
            id: userChatId,
            type: BlockType.CHAT,
            position: { x: 0, y: 0 },
            content: message,
            meta: { role: 'user' }
        };

        // 2. Add Thinking Action Log
        const thinkingId = `action-think-${Date.now()}`;
        const thinkingLog: CanvasItem = {
            id: thinkingId,
            type: BlockType.ACTION_LOG,
            position: { x: 0, y: -450 },
            content: 'Agent is analyzing context...',
            meta: { actionType: 'THINKING' }
        };

        setItems(prev => [...prev, userChat, thinkingLog]);

        // 3. Call Gemini
        const contextContent = items
            .filter(i => i.type === BlockType.CONTEXT)
            .map(i => `${i.title}:\n${i.content}`)
            .join('\n\n');

        const response = await generateAgentResponse(message, contextContent, artifact?.content || '');

        // 4. Handle Response
        setItems(prev => {
            const filtered = prev.filter(i => i.id !== thinkingId);

            const newLogs = [];
            if (response.suggestedArtifact) {
                newLogs.push({
                    id: `action-write-${Date.now()}`,
                    type: BlockType.ACTION_LOG,
                    position: { x: 0, y: -450 },
                    content: 'Agent updated artifact',
                    meta: { actionType: 'WRITING' }
                });
            } else {
                newLogs.push({
                    id: `action-reply-${Date.now()}`,
                    type: BlockType.ACTION_LOG,
                    position: { x: 0, y: -450 },
                    content: 'Agent replied',
                    meta: { actionType: 'DONE' }
                });
            }

            const agentChat: CanvasItem = {
                id: `chat-agent-${Date.now()}`,
                type: BlockType.CHAT,
                position: { x: 0, y: 0 },
                content: response.text,
                meta: { role: 'agent' }
            };

            let finalItems = [...filtered, ...newLogs, agentChat];
            if (response.suggestedArtifact && artifact) {
                finalItems = finalItems.map(item => {
                    if (item.type === BlockType.ARTIFACT) {
                        return { ...item, content: response.suggestedArtifact!, meta: { ...item.meta, version: (parseFloat(item.meta?.version || '0') + 0.1).toFixed(1) } };
                    }
                    return item;
                });
            }

            return finalItems;
        });

        setIsThinking(false);
    };

    const removeActionLog = useCallback((id: string) => {
        setItems(prev => prev.filter(i => i.id !== id));
    }, []);

    const handleUpdatePosition = useCallback(async (id: string, newPos: Position) => {
        setItems(prev => prev.map(item => item.id === id ? { ...item, position: newPos } : item));
        // Persist to backend (fire and forget for performance, could add debounce)
        try {
            await workspaceService.updateItem(id, { position_x: newPos.x, position_y: newPos.y });
        } catch (err) {
            console.warn("Failed to persist position update:", err);
        }
    }, []);

    const handleUpload = async () => {
        if (!workspaceId) return;
        const newContext: CanvasItem = {
            id: `temp-${Date.now()}`, // Temporary ID until we get the real one from backend
            type: BlockType.CONTEXT,
            position: { x: -200, y: -100 },
            title: 'Uploaded Document.pdf',
            content: "This is a simulated uploaded document content.\nIt would contain parsed text from a PDF or similar.",
            isCollapsed: false,
            meta: { type: 'text' }
        };

        try {
            const createdItem = await workspaceService.createItem(workspaceId, mapToBackendItem(newContext));
            setItems(prev => [...prev, mapBackendItem(createdItem)]);
        } catch (err) {
            console.error("Failed to create item:", err);
            // Optimistically add locally if backend fails (for demo purposes)
            setItems(prev => [...prev, newContext]);
        }
    };

    if (isLoading) {
        return (
            <div className="w-full h-full flex items-center justify-center">
                <div className="text-gray-500 animate-pulse">Loading workspace...</div>
            </div>
        );
    }

    return (
        <>
            <div className="w-full h-full relative">
                <Canvas
                    viewport={viewport}
                    onViewportChange={setViewport}
                    mode={interactionMode}
                >
                    {canvasItems.map(item => {
                        let content;
                        switch (item.type) {
                            case BlockType.CONTEXT:
                                content = <ContextBlock item={item} />;
                                break;
                            case BlockType.ARTIFACT:
                                content = <ArtifactBlock item={item} isActive={true} />;
                                break;
                            case BlockType.ACTION_LOG:
                                content = <ActionLogBlock item={item} onExpire={removeActionLog} />;
                                break;
                            default:
                                content = null;
                        }

                        if (!content) return null;

                        return (
                            <CanvasItemWrapper
                                key={item.id}
                                id={item.id}
                                position={item.position}
                                scale={viewport.scale}
                                mode={interactionMode}
                                onPositionChange={handleUpdatePosition}
                            >
                                {content}
                            </CanvasItemWrapper>
                        );
                    })}
                </Canvas>
            </div>

            <ChatPanel messages={chatItems} onSend={handleSendMessage} isThinking={isThinking} />

            <Toolbar
                mode={interactionMode}
                onModeChange={setInteractionMode}
                onUpload={handleUpload}
            />
        </>
    );
};

export default WorkspacePage;
