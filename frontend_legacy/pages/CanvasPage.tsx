import React, { useState, useCallback } from 'react';
import Canvas from '../components/Canvas/Canvas';
import CanvasItemWrapper from '../components/Canvas/CanvasItemWrapper';
import ContextBlock from '../components/blocks/ContextBlock';
import ArtifactBlock from '../components/blocks/ArtifactBlock';
import ActionLogBlock from '../components/blocks/ActionLogBlock';
import ChatPanel from '../components/UI/ChatPanel';
import Toolbar from '../components/UI/Toolbar';
import { generateAgentResponse } from '../services/geminiService';
import { CanvasItem, BlockType, InteractionMode, Viewport, Position } from '../types';

// Initial Mock Data
const INITIAL_ITEMS: CanvasItem[] = [
    {
        id: 'context-1',
        type: BlockType.CONTEXT,
        position: { x: -400, y: -200 },
        title: 'Meeting Notes - Kickoff',
        content: "Stakeholders want a 'calm' interface.\nMust support infinite canvas.\nAvoid clutter.\nTarget audience: PMs and Engineers.",
        isCollapsed: false,
        meta: { type: 'text' }
    },
    {
        id: 'context-2',
        type: BlockType.CONTEXT,
        position: { x: -350, y: 100 },
        title: 'Competitor Analysis',
        content: "Miro is too chaotic.\nNotion is too rigid.\nWe need something in between.",
        isCollapsed: true,
        meta: { type: 'text' }
    },
    {
        id: 'context-3',
        type: BlockType.CONTEXT,
        position: { x: -450, y: 0 },
        title: 'UI Inspiration',
        content: "https://picsum.photos/400/300",
        isCollapsed: true,
        meta: { type: 'image' }
    },
    {
        id: 'artifact-1',
        type: BlockType.ARTIFACT,
        position: { x: 0, y: 0 },
        title: 'Product Requirement Doc',
        content: "# Agentic Work Canvas PRD\n\n## 1. Executive Summary\nThe Agentic Work Canvas is a unified workspace designed to bridge the gap between messy thought processes and clean deliverables. It utilizes AI agents to actively organize, synthesize, and draft content alongside the user.\n\n## 2. Core Philosophy\n- One infinite canvas.\n- No panels.\n- Visual hierarchy is king.\n\n## 3. Key Features\n- Context Blocks\n- Artifacts\n- Temporal Chat",
        meta: { version: '0.9', status: 'Draft' }
    }
];

const CanvasPage: React.FC = () => {
    const [items, setItems] = useState<CanvasItem[]>(INITIAL_ITEMS);
    const [isThinking, setIsThinking] = useState(false);
    const [viewport, setViewport] = useState<Viewport>({ x: 0, y: 0, scale: 1 });
    const [interactionMode, setInteractionMode] = useState<InteractionMode>(InteractionMode.SELECT);

    // Filter items for different views
    const canvasItems = items.filter(i => i.type !== BlockType.CHAT);
    const chatItems = items.filter(i => i.type === BlockType.CHAT);

    const handleSendMessage = async (message: string) => {
        setIsThinking(true);
        const artifact = items.find(i => i.type === BlockType.ARTIFACT)!;

        // 1. Add User Chat Block (Position irrelevant for panel)
        const userChatId = `chat-user-${Date.now()}`;
        const userChat: CanvasItem = {
            id: userChatId,
            type: BlockType.CHAT,
            position: { x: 0, y: 0 },
            content: message,
            meta: { role: 'user' }
        };

        // 2. Add Thinking Action Log (Visible on Canvas above artifact)
        const thinkingId = `action-think-${Date.now()}`;
        const thinkingLog: CanvasItem = {
            id: thinkingId,
            type: BlockType.ACTION_LOG,
            position: { x: 0, y: -450 }, // Above artifact
            content: 'Agent is analyzing context...',
            meta: { actionType: 'THINKING' }
        };

        setItems(prev => [...prev, userChat, thinkingLog]);

        // 3. Call Gemini
        const contextContent = items
            .filter(i => i.type === BlockType.CONTEXT)
            .map(i => `${i.title}:\n${i.content}`)
            .join('\n\n');

        const response = await generateAgentResponse(message, contextContent, artifact.content);

        // 4. Handle Response
        setItems(prev => {
            // Remove thinking log
            const filtered = prev.filter(i => i.id !== thinkingId);

            // Add "Writing" log if artifact updated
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

            // Add Agent Chat
            const agentChat: CanvasItem = {
                id: `chat-agent-${Date.now()}`,
                type: BlockType.CHAT,
                position: { x: 0, y: 0 },
                content: response.text,
                meta: { role: 'agent' }
            };

            // Update Artifact if needed
            let finalItems = [...filtered, ...newLogs, agentChat];
            if (response.suggestedArtifact) {
                finalItems = finalItems.map(item => {
                    if (item.type === BlockType.ARTIFACT) {
                        return { ...item, content: response.suggestedArtifact!, meta: { ...item.meta, version: (parseFloat(item.meta.version) + 0.1).toFixed(1) } };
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

    const handleUpdatePosition = useCallback((id: string, newPos: Position) => {
        setItems(prev => prev.map(item => item.id === id ? { ...item, position: newPos } : item));
    }, []);

    const handleUpload = () => {
        // Simulated upload for now
        const newContextId = `context-upload-${Date.now()}`;
        const newContext: CanvasItem = {
            id: newContextId,
            type: BlockType.CONTEXT,
            position: { x: -200, y: -100 },
            title: 'Uploaded Document.pdf',
            content: "This is a simulated uploaded document content.\nIt would contain parsed text from a PDF or similar.",
            isCollapsed: false,
            meta: { type: 'text' }
        };
        setItems(prev => [...prev, newContext]);
    };

    return (
        <>
            <div className="w-full h-full relative">
                <Canvas
                    viewport={viewport}
                    onViewportChange={setViewport}
                    mode={interactionMode}
                >
                    {canvasItems.map(item => {
                        // Wrap render content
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

            {/* Floating Chat Panel on the right */}
            <ChatPanel messages={chatItems} onSend={handleSendMessage} isThinking={isThinking} />

            {/* Mode Toolbar */}
            <Toolbar
                mode={interactionMode}
                onModeChange={setInteractionMode}
                onUpload={handleUpload}
            />
        </>
    );
};

export default CanvasPage;
