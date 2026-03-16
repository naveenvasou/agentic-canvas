/**
 * ChatMessage - Renders a single chat message bubble
 * Shows user/bot avatar, message content, and source citations
 */
import React from 'react';
import { ChatMessage as ChatMessageType } from '../../types';
import ReactMarkdown from 'react-markdown';
import { Bot, GripVertical } from 'lucide-react';

interface Props {
    message: ChatMessageType;
}

const ChatMessage: React.FC<Props> = ({ message }) => {
    const isUser = message.role === 'user';

    // Dedupe sources
    const uniqueSources = message.sources ? Array.from(new Set(message.sources)) : [];

    const onDragStart = (event: React.DragEvent, content: string) => {
        event.dataTransfer.setData('application/reactflow/type', 'artifact');
        event.dataTransfer.setData('application/reactflow/content', content);
        event.dataTransfer.effectAllowed = 'copy';
    };

    return (
        <div className={`flex w-full mb-4 animate-in slide-in-from-bottom-2 duration-300 group ${isUser ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex items-start gap-2 max-w-[90%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Gutter (Avatar + Handle) */}
                <div className={`flex flex-col items-center gap-1 ${isUser ? '' : 'mt-1'}`}>
                    {/* Avatar */}
                    <div
                        className={`flex-shrink-0 w-7 h-7 mt-3 mb-3 rounded-full flex items-center justify-center shadow-sm border
                            ${isUser ? 'bg-blue-100 border-blue-200 text-blue-700' : 'bg-white border-purple-200 text-purple-700'}
                        `}
                    >
                        {isUser ? <span className="text-xs">N</span> : <Bot size={12} />}
                    </div>

                    {/* Drag Handle (Agent only) */}
                    {!isUser && (
                        <div
                            className="opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing text-gray-300 hover:text-gray-500 p-1"
                            draggable
                            onDragStart={(e) => onDragStart(e, message.content)}
                            title="Drag to canvas"
                        >
                            <GripVertical size={14} />
                        </div>
                    )}
                </div>

                {/* Bubble */}
                <div
                    className={`relative px-4 py-3 rounded-2xl text-sm 
                        ${isUser
                            ? "bg-gradient-to-b from-[#3b82f6] to-[#1d4ed8] px-6 py-2 rounded-3xl text-white text-sm font-medium shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),_0_2px_10px_rgba(0,0,0,0.3)] ring-1 ring-inset ring-white/10 border-t border-t-blue-400/40 border-b border-b-blue-900/80"
                            : 'bg-white/40 backdrop-blur-lg text-gray-800 border border-white/40 shadow-sm'
                        }
                    `}
                >
                    <div className={`whitespace-pre-wrap ${isUser ? 'text-white' : 'prose prose-sm max-w-none text-gray-800'}`}>
                        {isUser ? (
                            message.content
                        ) : (
                            <ReactMarkdown
                                components={{
                                    code({ node, inline, className, children, ...props }: any) {
                                        return !inline ? (
                                            <div className="bg-gray-800 text-gray-100 p-2 rounded-md my-2 overflow-x-auto text-xs">
                                                <code className={className} {...props}>
                                                    {children}
                                                </code>
                                            </div>
                                        ) : (
                                            <code className="bg-gray-100 text-red-500 px-1 py-0.5 rounded text-xs font-mono" {...props}>
                                                {children}
                                            </code>
                                        );
                                    }
                                }}
                            >
                                {message.content}
                            </ReactMarkdown>
                        )}
                    </div>

                    {/* Sources Footer */}
                    {!isUser && uniqueSources.length > 0 && (
                        <div className="mt-3 pt-2 border-t border-gray-100">
                            <div className="flex flex-wrap gap-1.5 opacity-80">
                                {uniqueSources.map((source, i) => (
                                    <div key={i} className="px-2 py-0.5 rounded-md bg-gray-50 text-[10px] text-gray-500 border border-gray-200/60 inline-flex items-center gap-1 max-w-[200px] truncate" title={source}>
                                        <span className="w-1 h-1 rounded-full bg-indigo-400"></span>
                                        <span className="truncate">{source.replace('https://', '').replace('www.', '')}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChatMessage;
