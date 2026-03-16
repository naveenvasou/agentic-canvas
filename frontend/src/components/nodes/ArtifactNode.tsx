/**
 * ArtifactNode - Agent-created documents with markdown rendering
 */
import React, { memo, useState, useEffect } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { MoreHorizontal, Trash2 } from 'lucide-react';

export interface ArtifactNodeData {
    title: string;
    content: string;
    artifactType: 'markdown' | 'code' | 'mermaid';
    version?: string;
    onDelete?: (id: string) => void;
    [key: string]: any;
}

// Document dimensions
const DOC_WIDTH = 680;
const DOC_HEIGHT = 780;

export const ArtifactNode = memo(({ id, data, selected }: NodeProps<Node<ArtifactNodeData>>) => {
    const { title, content, artifactType, version = '1.0' } = data;

    // Dynamic import for Markdown
    const [Markdown, setMarkdown] = useState<any>(null);
    useEffect(() => {
        import('react-markdown').then(mod => setMarkdown(() => mod.default));
    }, []);

    return (
        <div
            style={{ width: DOC_WIDTH, minHeight: DOC_HEIGHT }}
            className={`bg-white p-2 rounded-[50px] shadow-2xl border flex flex-col overflow-hidden ${selected ? 'ring-1 ring-gray-300' : 'border-gray-200'
                }`}
        >
            <Handle type="target" position={Position.Left} className="!bg-gray-500 !w-3 !h-3 !border-2 !border-white" />
            <Handle type="source" position={Position.Right} className="!bg-gray-500 !w-3 !h-3 !border-2 !border-white" />

            {/* Document Header */}
            <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                    {/* Document icon */}
                    <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" className="text-indigo-600">
                            <path d="M14 2H6C5.46957 2 4.96086 2.21071 4.58579 2.58579C4.21071 2.96086 4 3.46957 4 4V20C4 20.5304 4.21071 21.0391 4.58579 21.4142C4.96086 21.7893 5.46957 22 6 22H18C18.5304 22 19.0391 21.7893 19.4142 21.4142C19.7893 21.0391 20 20.5304 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M16 13H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M16 17H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            <path d="M10 9H9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-gray-800 text-sm">{title}</h3>
                            <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-100 text-indigo-700 rounded">
                                DRAFT
                            </span>
                        </div>
                        <p className="text-[11px] text-gray-400">Last edited by Agent • Just now</p>
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    {/* History icon */}
                    <button className="w-7 h-7 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400 transition-colors">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                        </svg>
                    </button>
                    {/* More options */}
                    <button className="w-7 h-7 rounded-lg hover:bg-gray-100 flex items-center justify-center text-gray-400 transition-colors">
                        <MoreHorizontal size={16} />
                    </button>
                    {data.onDelete && (
                        <button
                            onClick={(e) => { e.stopPropagation(); data.onDelete && data.onDelete(id); }}
                            className="w-7 h-7 rounded-lg hover:bg-red-50 hover:text-red-500 flex items-center justify-center text-gray-400 transition-colors"
                        >
                            <Trash2 size={14} />
                        </button>
                    )}
                </div>
            </div>

            {/* Document Body */}
            <div
                className="flex-1 p-3 overflow-auto"
                style={{ maxHeight: DOC_HEIGHT - 60 }}
            >
                <div className="p-8">
                    {artifactType === 'code' ? (
                        <pre className="text-sm font-mono bg-gray-900 text-gray-100 p-6 rounded-xl overflow-auto">
                            <code>{content}</code>
                        </pre>
                    ) : Markdown ? (
                        <div className="text-gray-800">
                            <Markdown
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
                                {content}
                            </Markdown>
                        </div>
                    ) : (
                        <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                            {content}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
});

ArtifactNode.displayName = 'ArtifactNode';
