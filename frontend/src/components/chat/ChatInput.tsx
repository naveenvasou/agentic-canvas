/**
 * ChatInput - The message input field for the chat panel
 */
import React, { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';

interface Props {
    onSend: (message: string) => void;
    isThinking: boolean;
}

const ChatInput: React.FC<Props> = ({ onSend, isThinking }) => {
    const [message, setMessage] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim()) {
            onSend(message);
            setMessage('');
        }
    };

    return (
        <div className="w-full p-4 border-t border-gray-100 bg-white/50 backdrop-blur-sm">
            <form
                onSubmit={handleSubmit}
                className="relative flex items-center gap-2 p-2 bg-white border border-gray-200 rounded-xl shadow-sm focus-within:ring-2 focus-within:ring-blue-500/20 focus-within:border-blue-500/50 transition-all"
            >
                <div className="pl-2 text-gray-400">
                    <Sparkles size={16} className={isThinking ? "animate-pulse text-blue-500" : ""} />
                </div>

                <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={isThinking ? "Working..." : "Message agent..."}
                    disabled={isThinking}
                    className="flex-1 px-2 py-2 bg-transparent border-none outline-none text-sm text-gray-800 placeholder-gray-400 font-medium"
                />

                <button
                    type="submit"
                    disabled={!message.trim() || isThinking}
                    className="p-2 bg-gray-900 text-white rounded-lg hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    <Send size={14} />
                </button>
            </form>
        </div>
    );
};

export default ChatInput;
