/**
 * React Flow Canvas Component
 * Production-grade infinite canvas for node-based workflows.
 * Uses controlled mode - state is managed by parent component.
 */
import React, { useCallback } from 'react';
import {
    ReactFlow,
    Background,
    MiniMap,
    addEdge,
    Connection,
    Node,
    Edge,
    BackgroundVariant,
    OnNodesChange,
    OnEdgesChange,
    applyNodeChanges,
    applyEdgeChanges,
    SelectionMode,
    NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { nodeTypes, ContextNodeData, ArtifactNodeData, WebNodeData, YouTubeNodeData } from '../nodes';
import CanvasToolbar from './CanvasToolbar';

export interface FlowCanvasProps {
    nodes: Node[];
    edges: Edge[];
    onNodesChange: (nodes: Node[]) => void;
    onEdgesChange: (edges: Edge[]) => void;
    onNodeDragStop?: (event: React.MouseEvent, node: Node, nodes: Node[]) => void;
}

const FlowCanvas: React.FC<FlowCanvasProps> = ({
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onNodeDragStop,
}) => {
    // Interaction Mode State
    const [interactionMode, setInteractionMode] = React.useState<'pan' | 'select'>('pan');

    // Handle React Flow's node change events (drag, select, etc.)
    const handleNodesChange: OnNodesChange = useCallback(
        (changes) => {
            const newNodes = applyNodeChanges(changes, nodes);
            onNodesChange(newNodes);
        },
        [nodes, onNodesChange]
    );

    // Handle React Flow's edge change events
    const handleEdgesChange: OnEdgesChange = useCallback(
        (changes) => {
            const newEdges = applyEdgeChanges(changes, edges);
            onEdgesChange(newEdges);
        },
        [edges, onEdgesChange]
    );

    // Handle new connections
    const onConnect = useCallback(
        (connection: Connection) => {
            const newEdge = {
                ...connection,
                id: `edge-${Date.now()}`,
                animated: true,
                style: { stroke: '#a78bfa', strokeWidth: 2 },
            };
            onEdgesChange(addEdge(newEdge as any, edges) as any);
        },
        [edges, onEdgesChange]
    );

    return (
        <div className="w-full h-full">
            <ReactFlow
                style={{ backgroundColor: '#fbfbfbff' }}
                minZoom={0.1}
                nodes={nodes}
                edges={edges}
                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}
                onConnect={onConnect}
                onNodeDragStop={onNodeDragStop}
                nodeTypes={nodeTypes as unknown as NodeTypes}
                fitView
                snapToGrid
                snapGrid={[16, 16]}
                defaultEdgeOptions={{
                    animated: true,
                    style: { stroke: '#a78bfa', strokeWidth: 2 },
                }}
                connectionLineStyle={{ stroke: '#a78bfa', strokeWidth: 2 }}
                proOptions={{ hideAttribution: true }}

                // Interaction Props
                panOnDrag={interactionMode === 'pan'}
                selectionOnDrag={interactionMode === 'select'}
                panOnScroll={true}
                selectionMode={interactionMode === 'select' ? SelectionMode.Full : SelectionMode.Partial}
            >
                <Background
                    variant={BackgroundVariant.Dots}
                    gap={34}
                    size={4}
                    color="rgba(156, 163, 175, 0.3)"
                />

                <CanvasToolbar
                    activeTool={interactionMode}
                    onToolChange={setInteractionMode}
                />

                {/* When the user sends a prompt message, what we will do is we will slide in a glass overlay, a very premium glass overlay, a translucent glass overlay, should be sliding in from the bottom to display the message, user message and agent messages. The height of this overlay shall increase as you know more and more messages come in and can reach a maximum height and then it can become scrollable. */}
            </ReactFlow>
        </div>
    );
};

// Export helper functions for external use
export { FlowCanvas };
export type { ContextNodeData, ArtifactNodeData, WebNodeData, YouTubeNodeData };
export default FlowCanvas;

