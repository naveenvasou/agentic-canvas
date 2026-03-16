/**
 * WebNode - Displays website preview with optional iframe
 */
import React, { memo, useState } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { Globe, ExternalLink, Trash2 } from 'lucide-react';

export interface WebNodeData {
    title: string;
    url: string;
    content: string;
    favicon?: string;
    onDelete?: (id: string) => void;
    [key: string]: any;
}

const isEmbeddable = (url: string) => {
    try {
        const hostname = new URL(url).hostname.replace('www.', '');
        const blocked = [
            'youtube.com', 'google.com', 'github.com', 'twitter.com', 'x.com',
            'facebook.com', 'instagram.com', 'linkedin.com', 'reddit.com'
        ];
        return !blocked.some(domain => hostname === domain || hostname.endsWith('.' + domain));
    } catch { return false; }
};

export const WebNode = memo(({ id, data, selected }: NodeProps<Node<WebNodeData>>) => {
    const [showIframe, setShowIframe] = useState(false);
    const embeddable = isEmbeddable(data.url);

    return (
        <div
            className={`w-[400px] bg-white/95 backdrop-blur-xl rounded-2xl shadow-lg border overflow-hidden ${selected ? 'border-blue-400 shadow-blue-100' : 'border-gray-200/50'
                }`}
        >
            <Handle type="target" position={Position.Left} className="!bg-blue-500 !w-3 !h-3 !border-2 !border-white" />
            <Handle type="source" position={Position.Right} className="!bg-blue-500 !w-3 !h-3 !border-2 !border-white" />

            {/* Header */}
            <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-cyan-50 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center text-white shrink-0">
                        <Globe size={16} />
                    </div>
                    <div className="min-w-0">
                        <h4 className="font-semibold text-gray-800 text-sm truncate">{data.title}</h4>
                        <p className="text-[10px] text-gray-400 truncate">{data.url}</p>
                    </div>
                </div>
                <div className="flex gap-1 shrink-0">
                    {embeddable && (
                        <button
                            onClick={() => setShowIframe(!showIframe)}
                            className={`w-7 h-7 rounded-lg hover:bg-white flex items-center justify-center text-xs transition-colors border border-gray-200 ${showIframe ? 'bg-blue-100 text-blue-600' : 'bg-white/80 text-gray-500'}`}
                            title="Toggle Preview"
                        >
                            {showIframe ? '−' : '⤢'}
                        </button>
                    )}
                    <a
                        href={data.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-7 h-7 rounded-lg bg-white/80 hover:bg-white flex items-center justify-center text-gray-500 text-xs transition-colors border border-gray-200"
                        title="Open in new tab"
                    >
                        <ExternalLink size={12} />
                    </a>
                    {data.onDelete && (
                        <button
                            onClick={(e) => { e.stopPropagation(); data.onDelete && data.onDelete(id); }}
                            className="w-7 h-7 rounded-lg bg-white/80 hover:bg-red-50 hover:text-red-500 flex items-center justify-center text-gray-500 text-xs transition-colors border border-gray-200"
                            title="Delete"
                        >
                            <Trash2 size={12} />
                        </button>
                    )}
                </div>
            </div>

            {/* Content */}
            {showIframe && embeddable ? (
                <div className="h-[300px] bg-gray-100 relative">
                    <iframe
                        src={data.url}
                        className="w-full h-full border-0 relative z-10"
                        sandbox="allow-scripts allow-same-origin allow-popups"
                        title={data.title}
                    />
                    <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-xs text-center p-4 z-0">
                        Loading preview...
                    </div>
                </div>
            ) : (
                <div
                    className={`p-4 transition-colors ${embeddable ? 'cursor-pointer hover:bg-gray-50/50' : ''}`}
                    onClick={() => embeddable && setShowIframe(true)}
                >
                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-4">
                        {data.content || "No preview available."}
                    </p>
                    {!embeddable && (
                        <p className="text-[10px] text-orange-400 mt-2">
                            This site cannot be embedded. Open in new tab to view.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
});

WebNode.displayName = 'WebNode';
