/**
 * WorkspacePage - Infinite Canvas Workspace
 * Uses React Flow for node-based canvas with custom Context and Artifact nodes.
 * Supports: File upload, URL paste, drag & drop
 */
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { ReactFlowProvider, useReactFlow, Node, Edge } from '@xyflow/react';
import { Toaster, toast } from 'sonner';
import FlowCanvas from '../components/Canvas/FlowCanvas';
// import { ChatPanel } from '../components/chat';
import { ChatInterface } from '../components/chat-v2';
import { YjsProvider } from '../providers';
import { workspaceService } from '../services/api';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useIngestion, useChat, isValidUrl } from '../hooks';

// Inner component that uses React Flow hooks
const WorkspaceContent: React.FC<{ workspaceId: string }> = ({ workspaceId }) => {
    const [nodes, setNodes] = useState<Node[]>([]);
    const [edges, setEdges] = useState<Edge[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { screenToFlowPosition } = useReactFlow();
    const queryClient = useQueryClient();

    // Load canvas items from backend
    const { data: canvasItems } = useQuery({
        queryKey: ['workspaceItems', workspaceId],
        queryFn: () => workspaceService.getItems(workspaceId),
    });

    // Handle item deletion
    const handleDeleteNode = useCallback(async (id: string) => {
        try {
            await workspaceService.deleteItem(id);
            toast.success('Deleted item');
            queryClient.invalidateQueries({ queryKey: ['workspaceItems', workspaceId] });
        } catch (err) {
            console.error('Delete failed:', err);
            toast.error('Failed to delete item');
        }
    }, [workspaceId, queryClient]);

    // Sync backend items to React Flow nodes
    useEffect(() => {
        if (canvasItems) {
            const flowNodes: Node[] = canvasItems.map((item: any) => ({
                id: item.id,
                type: item.type.toLowerCase(),
                position: { x: item.position_x, y: item.position_y },
                data: {
                    title: item.title,
                    content: item.content,
                    onDelete: handleDeleteNode,
                    ...item.meta
                }
            }));
            setNodes(flowNodes);
        }
    }, [canvasItems, handleDeleteNode]);

    // Mutation to update item position
    const updateItemMutation = useMutation({
        mutationFn: (vars: { id: string, updates: any }) => workspaceService.updateItem(vars.id, vars.updates)
    });

    // Handle node drag stop -> Persist position
    const onNodeDragStop = useCallback((event: any, node: Node, nodes: Node[]) => {
        updateItemMutation.mutate({
            id: node.id,
            updates: {
                position_x: node.position.x,
                position_y: node.position.y
            }
        });
    }, [updateItemMutation]);

    // Use custom hooks
    const {
        ingestUrl,
        ingestFile,
        createTextNote,
        reloadCanvas,
        getCenterPosition
    } = useIngestion({ workspaceId });

    const {
        messages,
        isThinking,
        sendMessage
    } = useChat({ workspaceId, nodes, onReloadCanvas: reloadCanvas });

    // Handle paste event (URLs or text)
    useEffect(() => {
        const handlePaste = async (e: ClipboardEvent) => {
            const activeElement = document.activeElement;
            if (activeElement?.tagName === 'INPUT' || activeElement?.tagName === 'TEXTAREA') {
                return;
            }

            const text = e.clipboardData?.getData('text/plain')?.trim();
            if (!text) return;

            const position = getCenterPosition();

            if (isValidUrl(text)) {
                e.preventDefault();
                await ingestUrl(text, position);
            } else if (text) {
                e.preventDefault();
                await createTextNote(text, position);
            }
        };

        window.addEventListener('paste', handlePaste);
        return () => window.removeEventListener('paste', handlePaste);
    }, [getCenterPosition, ingestUrl, createTextNote]);

    // Drag and drop handler
    const handleDrop = useCallback(async (e: React.DragEvent) => {
        e.preventDefault();

        const position = screenToFlowPosition({
            x: e.clientX,
            y: e.clientY,
        });

        // Handle files
        if (e.dataTransfer.files?.length > 0) {
            for (const file of Array.from(e.dataTransfer.files)) {
                await ingestFile(file, { ...position });
                position.x += 350;
                position.y += 50;
            }
            return;
        }

        // Handle Chat Artifact Drag
        const reactFlowType = e.dataTransfer.getData('application/reactflow/type');
        const reactFlowContent = e.dataTransfer.getData('application/reactflow/content');

        if (reactFlowType === 'artifact' && reactFlowContent) {
            try {
                await workspaceService.createItem(workspaceId, {
                    type: 'artifact',
                    title: 'AI Note',
                    content: reactFlowContent,
                    position_x: position.x,
                    position_y: position.y,
                    width: 450,
                    height: 500,
                    meta: {
                        artifactType: 'implementation_plan' // Defaulting to generic plan/note style
                    }
                });
                toast.success('Artifact created');
                reloadCanvas();
            } catch (err) {
                console.error('Failed to create artifact:', err);
                toast.error('Failed to drop artifact');
            }
            return;
        }

        // Handle dropped text/URL
        const droppedText = e.dataTransfer.getData('text/plain')?.trim();
        if (droppedText && isValidUrl(droppedText)) {
            await ingestUrl(droppedText, position);
        } else if (droppedText) {
            await createTextNote(droppedText, position);
        }
    }, [screenToFlowPosition, ingestUrl, ingestFile, createTextNote]);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    };

    return (
        <>
            <Toaster richColors position="top-center" />

            {/* Hidden file input for uploads */}
            <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={(e) => {
                    if (e.target.files) {
                        Array.from(e.target.files).forEach(file => ingestFile(file));
                    }
                }}
            />

            {/* Main Canvas */}
            <div
                className="w-full h-full"
                onDrop={handleDrop}
                onDragOver={handleDragOver}
            >
                <FlowCanvas
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={setNodes}
                    onEdgesChange={setEdges}
                    onNodeDragStop={onNodeDragStop}
                />
            </div>

            {/* Chat V2 Interface */}
            <ChatInterface
                messages={messages}
                onSend={sendMessage}
                isThinking={isThinking}
            />

            {/* Legacy Chat Panel (Disabled) */}
            {/* <ChatPanel
                messages={messages}
                onSend={sendMessage}
                isThinking={isThinking}
            /> */}
        </>
    );
};

// Main component with providers
const WorkspacePage: React.FC = () => {
    const { workspaceId } = useParams<{ workspaceId: string }>();

    if (!workspaceId) {
        return (
            <div className="flex items-center justify-center h-full">
                <div className="text-gray-500 text-lg">
                    No workspace selected
                </div>
            </div>
        );
    }

    return (
        <YjsProvider workspaceId={workspaceId}>
            <ReactFlowProvider>
                <WorkspaceContent workspaceId={workspaceId} />
            </ReactFlowProvider>
        </YjsProvider>
    );
};

export default WorkspacePage;
