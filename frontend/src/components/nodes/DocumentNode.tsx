import React, { memo } from 'react';
import { Handle, Position, NodeProps, Node, NodeResizer } from '@xyflow/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { FileText, MoreHorizontal, Trash2, Maximize2 } from 'lucide-react';

export interface DocumentNodeData {
    title?: string;
    content: string;
    onDelete?: (id: string) => void;
    [key: string]: any;
}

// Document dimensions (matching ArtifactNode)
const DOC_WIDTH = 680;
const DOC_HEIGHT = 780;

export const DocumentNode = memo(({ id, data, selected }: NodeProps<Node<DocumentNodeData>>) => {
    return (
        <div
            className={`bg-white/90 backdrop-blur-xl rounded-2xl shadow-lg border flex flex-col group overflow-hidden transition-all duration-300 ${selected ? 'border-indigo-400 shadow-indigo-100 ring-1 ring-indigo-400' : 'border-gray-200'
                }`}
            style={{ width: DOC_WIDTH, height: DOC_HEIGHT, minWidth: 300, minHeight: 200 }}
        >
            <NodeResizer
                isVisible={selected}
                minWidth={300}
                minHeight={200}
                handleStyle={{ width: 10, height: 10, borderRadius: 5 }}
                lineStyle={{ border: 'none' }}
            />

            <Handle type="target" position={Position.Left} className="!bg-indigo-400 !w-3 !h-3 !border-2 !border-white" />
            <Handle type="source" position={Position.Right} className="!bg-indigo-400 !w-3 !h-3 !border-2 !border-white" />

            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/50 drag-handle">
                <div className="flex items-center gap-2">
                    <div className="p-1.5 bg-indigo-50 text-indigo-500 rounded-lg">
                        <FileText size={16} />
                    </div>
                    <span className="font-semibold text-gray-700 text-sm">{data.title || 'Document'}</span>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-100 transition-colors">
                        <MoreHorizontal size={16} />
                    </button>
                    {data.onDelete && (
                        <button
                            onClick={(e) => { e.stopPropagation(); data.onDelete && data.onDelete(id); }}
                            className="p-1.5 text-gray-400 hover:text-red-500 rounded-md hover:bg-red-50 transition-colors"
                        >
                            <Trash2 size={16} />
                        </button>
                    )}
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-white">
                <div className="text-gray-800">
                    <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                            h1: ({ children }: any) => <h1 className="text-2xl font-bold text-gray-900 mb-4">{children}</h1>,
                            h2: ({ children }: any) => <h2 className="text-lg font-bold text-gray-900 mt-6 mb-3 pl-3 border-l-4 border-indigo-400">{children}</h2>,
                            h3: ({ children }: any) => <h3 className="text-base font-semibold text-gray-900 mt-4 mb-2">{children}</h3>,
                            p: ({ children }: any) => <p className="text-gray-900 leading-relaxed my-3">{children}</p>,
                            ul: ({ children }: any) => <ul className="list-disc list-inside my-3 space-y-1 text-gray-900">{children}</ul>,
                            ol: ({ children }: any) => <ol className="list-decimal list-inside my-3 space-y-1 text-gray-900">{children}</ol>,
                            li: ({ children }: any) => <li className="text-gray-900">{children}</li>,
                            strong: ({ children }: any) => <strong className="font-semibold text-gray-900">{children}</strong>,
                            code: ({ children }: any) => <code className="bg-indigo-50 text-indigo-800 px-1.5 py-0.5 rounded text-sm">{children}</code>,
                            blockquote: ({ children }: any) => <blockquote className="border-l-4 border-indigo-400 bg-indigo-50/50 pl-4 py-2 my-3 italic text-gray-700">{children}</blockquote>,
                            pre: ({ children }: any) => <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-auto my-3 text-sm">{children}</pre>,
                        }}
                    >
                        {data.content}
                    </ReactMarkdown>
                </div>
            </div>

            {/* Footer with resize hint if needed, mainly decorative or status */}
            {selected && (
                <div className="absolute bottom-1 right-1 opacity-50 pointer-events-none">
                    <Maximize2 size={10} className="text-indigo-400 rotate-90" />
                </div>
            )}
        </div>
    );
});

DocumentNode.displayName = 'DocumentNode';
