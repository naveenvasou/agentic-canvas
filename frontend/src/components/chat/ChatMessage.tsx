/**
 * ChatMessage - Renders a single chat message bubble
 * Shows user/bot avatar, message content, and source citations
 */
import React from 'react';
import { ChatMessage as ChatMessageType } from '../../types';
import { Bot } from 'lucide-react';

interface Props {
    message: ChatMessageType;
}

const ChatMessage: React.FC<Props> = ({ message }) => {
    const isUser = message.role === 'user';

    // Dedupe sources
    const uniqueSources = message.sources ? Array.from(new Set(message.sources)) : [];

    return (
        <div className={`flex w-full mb-4 animate-in slide-in-from-bottom-2 duration-300 ${isUser ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex items-center gap-3 max-w-[90%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                {/* Avatar */}
                <div
                    className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center shadow-sm border
                        ${isUser ? 'bg-blue-100 border-blue-200 text-blue-700' : 'bg-white border-purple-200 text-purple-700'}
                    `}
                >
                    {isUser ? <span className="text-xs">N</span> : <Bot size={12} />}
                </div>

                {/* Bubble */}
                <div
                    className={`relative px-4 py-3 rounded-2xl text-sm 
                        ${isUser
                            ? 'bg-gray-200/40 text-gray-700 border-blue-600'
                            : 'bg-white text-gray-700 border border-gray-100 shadow-sm'
                        }
                    `}
                >
                    <div className="whitespace-pre-wrap">{message.content}</div>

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
