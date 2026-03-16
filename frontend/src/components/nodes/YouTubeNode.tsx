/**
 * YouTubeNode - Displays YouTube video player
 */
import React, { memo, useState } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { Youtube, Play, ExternalLink, Trash2 } from 'lucide-react';

export interface YouTubeNodeData {
    title: string;
    videoId: string;
    url: string;
    content: string;
    onDelete?: (id: string) => void;
    [key: string]: any;
}

export const YouTubeNode = memo(({ id, data, selected }: NodeProps<Node<YouTubeNodeData>>) => {
    const [showPlayer, setShowPlayer] = useState(true);

    return (
        <div
            className={`w-[400px] p-4 bg-white/95 backdrop-blur-xl rounded-2xl shadow-lg border overflow-hidden ${selected ? 'border-red-400 shadow-red-100' : 'border-gray-200/50'
                }`}
        >
            <Handle type="target" position={Position.Left} className="!bg-red-500 !w-3 !h-3 !border-2 !border-white" />
            <Handle type="source" position={Position.Right} className="!bg-red-500 !w-3 !h-3 !border-2 !border-white" />

            {/* Header */}
            <div className="px-4 py-3 bg-white border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-red-500 flex items-center justify-center text-white shrink-0">
                        <Youtube size={16} />
                    </div>
                    <div className="min-w-0">
                        <h4 className="font-semibold text-gray-800 text-sm truncate">{data.title}</h4>
                        <p className="text-[10px] text-gray-400">YouTube Video</p>
                    </div>
                </div>
                <div className="flex gap-1 shrink-0">
                    <button
                        onClick={() => setShowPlayer(!showPlayer)}
                        className="w-7 h-7 rounded-lg bg-white/80 hover:bg-white flex items-center justify-center text-gray-500 text-xs transition-colors border border-gray-200"
                    >
                        {showPlayer ? '−' : <Play size={12} />}
                    </button>
                    <a
                        href={data.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-7 h-7 rounded-lg bg-white/80 hover:bg-white flex items-center justify-center text-gray-500 text-xs transition-colors border border-gray-200"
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

            {/* Video Player */}
            {data.videoId && showPlayer ? (
                <div className="aspect-video bg-black rounded-lg">
                    <iframe
                        src={`https://www.youtube.com/embed/${data.videoId}`}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title={data.title}
                    />
                </div>
            ) : (
                <div className="p-4 cursor-pointer hover:bg-gray-50/50 transition-colors" onClick={() => data.videoId ? setShowPlayer(true) : window.open(data.url, '_blank')}>
                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-4">
                        {data.content || "Click to play video..."}
                    </p>
                    {!data.videoId && (
                        <p className="text-[10px] text-red-500 mt-2">
                            Video ID not found. Click to open on YouTube.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
});

YouTubeNode.displayName = 'YouTubeNode';
