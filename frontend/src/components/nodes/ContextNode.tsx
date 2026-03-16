/**
 * ContextNode - Displays uploaded files and text snippets
 */
import React, { memo } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';
import { FileText, Image as ImageIcon, Link2, MoreHorizontal, Trash2 } from 'lucide-react';

export interface ContextNodeData {
    title: string;
    content: string;
    fileUrl?: string;
    fileType?: string; // 'image' | 'pdf' | 'text' | 'link'
    fileSize?: number;
    onDelete?: (id: string) => void;
    [key: string]: any;
}

export const ContextNode = memo(({ id, data, selected }: NodeProps<Node<ContextNodeData>>) => {
    const isImage = data.fileType === 'image';

    let Icon = FileText;
    if (isImage) Icon = ImageIcon;
    if (data.fileType === 'link') Icon = Link2;
    if (data.fileType === 'pdf') Icon = FileText;

    return (
        <div
            className={`w-[320px] bg-white/90 backdrop-blur-xl rounded-3xl shadow-lg border p-1 group hover:shadow-xl transition-all duration-300 cursor-pointer ${selected ? 'border-indigo-400 shadow-indigo-100' : 'border-gray-100/50'
                }`}
        >
            <Handle type="target" position={Position.Left} className="!bg-indigo-400 !w-3 !h-3 !border-2 !border-white" />
            <Handle type="source" position={Position.Right} className="!bg-indigo-400 !w-3 !h-3 !border-2 !border-white" />

            <div className="p-5 flex flex-col gap-4">
                <div className="flex items-start justify-between">
                    <div className="flex gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-500 group-hover:text-gray-800 transition-colors">
                            <Icon size={18} />
                        </div>
                        <div>
                            <h4 className="font-semibold text-gray-800 text-sm leading-snug break-words line-clamp-2">{data.title}</h4>
                            <p className="text-[11px] text-gray-400 mt-0.5 font-medium">
                                {data.fileSize ? `${(data.fileSize / 1024).toFixed(1)} KB` : 'Text Snippet'}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button className="text-gray-300 hover:text-gray-600 transition-colors">
                            <MoreHorizontal size={16} />
                        </button>
                        {data.onDelete && (
                            <button
                                onClick={(e) => { e.stopPropagation(); data.onDelete && data.onDelete(id); }}
                                className="text-gray-300 hover:text-red-500 transition-colors"
                            >
                                <Trash2 size={16} />
                            </button>
                        )}
                    </div>
                </div>

                <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-100">
                    {isImage && data.fileUrl ? (
                        <img src={data.fileUrl} alt={data.title} className="w-full h-24 object-cover rounded-lg opacity-90 hover:opacity-100 transition-opacity" />
                    ) : (
                        <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">
                            {data.content}
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
});

ContextNode.displayName = 'ContextNode';
