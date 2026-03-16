# Frontend Architecture Guide

## Tech Stack
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Flow** - Infinite canvas with draggable nodes
- **TanStack Query** - Server state management
- **Yjs** - (Prepared for) real-time collaboration
- **Sonner** - Toast notifications

---

## Directory Structure

```
src/
├── components/
│   ├── nodes/          # React Flow node components
│   ├── chat/           # Chat panel components
│   ├── Canvas/         # Canvas wrapper
│   └── Sidebar/        # Navigation sidebar
│
├── hooks/              # Custom React hooks
├── pages/              # Route pages
├── providers/          # Context providers
├── services/           # API client
└── types.ts            # TypeScript types
```

---

## Component Architecture

### 1. Entry Point (`App.tsx`)
```
App.tsx
├── Router
│   └── Layout
│       ├── Sidebar          # Navigation
│       └── <Outlet>         # Page content
│           ├── Dashboard    # Workspace list
│           └── WorkspacePage # Main canvas
```

### 2. WorkspacePage Flow
```
WorkspacePage.tsx
├── YjsProvider          # Real-time sync (future)
│   └── ReactFlowProvider # React Flow context
│       └── WorkspaceContent
│           ├── FlowCanvas       # The infinite canvas
│           │   ├── ContextNode  # File/text cards
│           │   ├── WebNode      # Website previews
│           │   ├── YouTubeNode  # Video players
│           │   └── ArtifactNode # AI-generated docs
│           │
│           └── ChatPanel        # AI chat sidebar
│               ├── ChatMessage  # Individual messages
│               └── ChatInput    # Message input
```

---

## Key Components

### Nodes (`components/nodes/`)

Each node is a **React Flow custom node** rendered on the canvas:

| Component | Purpose | File Size |
|-----------|---------|-----------|
| `ContextNode` | Displays uploaded files, PDFs, text snippets | ~75 lines |
| `WebNode` | Shows website with optional iframe embed | ~110 lines |
| `YouTubeNode` | Embeds YouTube video player | ~90 lines |
| `ArtifactNode` | AI-generated markdown documents (A4 style) | ~125 lines |

**Common Pattern:**
```tsx
export const SomeNode = memo(({ id, data, selected }: NodeProps<Node<DataType>>) => {
    return (
        <div className={`...styles... ${selected ? 'ring-2' : ''}`}>
            <Handle type="target" position={Position.Left} />
            <Handle type="source" position={Position.Right} />
            {/* Content */}
        </div>
    );
});
```

### Chat (`components/chat/`)

| Component | Purpose |
|-----------|---------|
| `ChatPanel` | Fixed sidebar with message list + input |
| `ChatMessage` | Individual chat bubble (user/bot styling) |
| `ChatInput` | Input field with send button |

---

## Custom Hooks (`hooks/`)

### `useIngestion`
Handles all content ingestion:
```ts
const { ingestUrl, ingestFile, createTextNote, reloadCanvas } = useIngestion({ workspaceId });
```

**Functions:**
- `ingestUrl(url)` - Fetch & embed website/YouTube
- `ingestFile(file)` - Upload & process PDF/images
- `createTextNote(text)` - Create text snippet node
- `reloadCanvas()` - Refresh nodes from backend

### `useChat`
Handles AI chat with RAG:
```ts
const { messages, isThinking, sendMessage } = useChat({ workspaceId, nodes, onReloadCanvas });
```

**Flow:**
1. User sends message
2. Semantic search finds relevant content
3. Context injected into AI prompt
4. AI responds (may create artifacts)
5. If artifact created → canvas reloads

---

## Data Flow

```
┌─────────────────────────────────────────────────────────┐
│                    WorkspacePage                         │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌──────────────────────┐    ┌──────────────────────┐   │
│  │    React Query       │    │      useState         │   │
│  │  (Server State)      │    │   (Local State)       │   │
│  │                      │    │                       │   │
│  │  canvasItems ───────────> nodes, edges           │   │
│  └──────────────────────┘    └───────────┬──────────┘   │
│                                          │               │
│  ┌───────────────────────────────────────▼───────────┐  │
│  │                  FlowCanvas                         │  │
│  │  • Renders nodes on infinite canvas                 │  │
│  │  • Handles drag/drop positioning                    │  │
│  │  • Persists position changes to backend             │  │
│  └─────────────────────────────────────────────────────┘  │
│                                                          │
│  ┌─────────────────────────────────────────────────────┐  │
│  │                   ChatPanel                          │  │
│  │  • Uses useChat hook                                 │  │
│  │  • Semantic search → Context injection               │  │
│  │  • AI response → may trigger canvas reload           │  │
│  └─────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## API Integration (`services/api.ts`)

```ts
// Workspace CRUD
workspaceService.getItems(workspaceId)
workspaceService.createItem(workspaceId, data)
workspaceService.updateItem(itemId, updates)
workspaceService.deleteItem(itemId)

// Content Ingestion
ingestionService.ingestUrl(url, workspaceId, position)
ingestionService.ingestFile(file, workspaceId, position)
ingestionService.search(query, workspaceId, limit)  // RAG search

// AI Chat
aiService.generate(prompt, context, workspaceId)
```

---

## State Management Strategy

| Type | Tool | Usage |
|------|------|-------|
| **Server State** | TanStack Query | Canvas items from DB |
| **Local UI State** | useState | Chat messages, isThinking |
| **Node Positions** | React Flow | Drag/drop, viewport |
| **Realtime Sync** | Yjs (future) | Multi-user collaboration |

---

## Key User Interactions

### 1. Paste URL/Text
```
User pastes → handlePaste → isValidUrl()?
  ├─ Yes → ingestUrl() → API call → reloadCanvas()
  └─ No  → createTextNote() → API call → reloadCanvas()
```

### 2. Drag & Drop File
```
User drops file → handleDrop → ingestFile() → API processes
  → Creates embeddings → Node appears on canvas
```

### 3. Chat with AI
```
User sends message → sendMessage()
  → Search for RAG context (ingestionService.search)
  → aiService.generate(message, context)
  → If should_reload → reloadCanvas() (artifact created)
```

### 4. Delete Node
```
User clicks delete → handleDeleteNode(id)
  → workspaceService.deleteItem(id)
  → queryClient.invalidateQueries() → Node removed
```

---

## Styling Approach

- **Tailwind CSS** for utility classes
- **Glassmorphism** effects (`backdrop-blur`, `bg-white/90`)
- **Yellow/Amber accent** for artifacts (matching reference design)
- **Consistent shadows** and rounded corners

---

## File Responsibilities Summary

| File | Responsibility |
|------|----------------|
| `App.tsx` | Routing, layout structure |
| `WorkspacePage.tsx` | Canvas page, manages nodes/edges, drag-drop |
| `FlowCanvas.tsx` | React Flow wrapper, background, controls |
| `nodes/*.tsx` | Individual node UI components |
| `chat/*.tsx` | Chat UI components |
| `hooks/useIngestion.ts` | URL/file upload logic |
| `hooks/useChat.ts` | Chat + RAG logic |
| `services/api.ts` | Axios API client |
| `types.ts` | TypeScript interfaces |
