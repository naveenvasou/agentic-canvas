export enum BlockType {
  CONTEXT = 'CONTEXT',
  ARTIFACT = 'ARTIFACT',
  CHAT = 'CHAT',
  ACTION_LOG = 'ACTION_LOG',
}

export enum AgentActionType {
  THINKING = 'THINKING',
  WRITING = 'WRITING',
  READING = 'READING',
  DONE = 'DONE',
}

export enum InteractionMode {
  SELECT = 'SELECT',
  PAN = 'PAN',
}

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface CanvasItem {
  id: string;
  type: BlockType;
  position: Position;
  size?: Size;
  content: string; // Text content or HTML
  title?: string; // For artifacts or context
  meta?: any; // Extra data like timestamp, author, or specific config
  relatedTo?: string; // ID of the artifact this belongs to
  isCollapsed?: boolean;
}

export interface Viewport {
  x: number;
  y: number;
  scale: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  created_at: string;
  sources?: string[];
}