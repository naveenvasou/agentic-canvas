/**
 * Node Types Registry
 * Central export for all React Flow node types
 */
import { ContextNode, ContextNodeData } from './ContextNode';
import { WebNode, WebNodeData } from './WebNode';
import { YouTubeNode, YouTubeNodeData } from './YouTubeNode';
import { ArtifactNode, ArtifactNodeData } from './ArtifactNode';
import { DocumentNode, DocumentNodeData } from './DocumentNode';

// Node types registry for React Flow
export const nodeTypes = {
    context: ContextNode,
    artifact: ArtifactNode,
    web: WebNode,
    youtube: YouTubeNode,
    document: DocumentNode,
};

// Re-export components and data types
export { ContextNode, WebNode, YouTubeNode, ArtifactNode, DocumentNode };
export type { ContextNodeData, WebNodeData, YouTubeNodeData, ArtifactNodeData, DocumentNodeData };
