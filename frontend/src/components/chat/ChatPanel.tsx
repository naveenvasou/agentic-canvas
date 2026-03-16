/**
 * ChatPanel - The main chat sidebar panel
 * Contains message list, input field, and manages scroll behavior
 */
import React, { useRef, useEffect } from 'react';
import { ChatMessage as ChatMessageType } from '../../types';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { MessageSquareText } from 'lucide-react';

interface Props {
    messages: ChatMessageType[];
    onSend: (message: string) => void;
    isThinking: boolean;
}

const ChatPanel: React.FC<Props> = ({ messages, onSend, isThinking }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom when messages change
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isThinking]);

    return (
        <div className="fixed top-8 right-4 bottom-8 w-[450px] bg-white/90 backdrop-blur-xl border border-gray-200 shadow-2xl rounded-2xl flex flex-col overflow-hidden z-50">
            {/* Header */}
            <div className="px-5 py-4 border-b border-gray-100 bg-white/50 flex items-center gap-2">
                <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg">
                    <MessageSquareText size={16} />
                </div>
                <div>
                    <h3 className="font-semibold text-gray-800 text-sm">Agent Chat</h3>
                    <p className="text-[10px] text-gray-400 font-medium tracking-wide uppercase">Context Aware</p>
                </div>
            </div>

            {/* Messages Area */}
            <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-2 scroll-smooth"
            >
                {messages.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-gray-400 text-sm text-center px-8 opacity-60">
                        <SparklesIcon />
                        <p className="mt-3">The agent is ready.<br />Ask to edit, summarize, or generate content.</p>
                    </div>
                ) : (
                    messages.map((item) => <ChatMessage key={item.id} message={item} />)
                )}

                {/* Thinking indicator */}
                {isThinking && (
                    <div className="flex w-full mb-4 justify-start animate-pulse opacity-50">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gray-100 border border-gray-200"></div>
                            <div className="bg-gray-50 h-10 w-24 rounded-2xl border border-gray-100"></div>
                        </div>
                    </div>
                )}
            </div>

            {/* Input Area */}
            <ChatInput onSend={onSend} isThinking={isThinking} />
        </div>
    );
};

const SparklesIcon = () => (
    <svg
        width="48"
        height="48"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-gray-300"
    >
        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    </svg>
);

export default ChatPanel;
