/**
 * ChatInputV2 - Floating pill-shaped input field
 * Positioned at the bottom center of the screen
 */
import React, { useState } from 'react';
import { ArrowUp, Sparkles } from 'lucide-react';

interface Props {
    onSend: (message: string) => void;
    isThinking: boolean;
    inputRef?: React.RefObject<HTMLInputElement | null>;
}

const ChatInputV2: React.FC<Props> = ({ onSend, isThinking, inputRef }) => {
    const [message, setMessage] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (message.trim()) {
            onSend(message);
            setMessage('');
        }
    };

    return (
        <div className="relative w-full max-w-[600px] mx-auto px-4 z-[100]">
            <form
                onSubmit={handleSubmit}
                className="relative mb-2 flex items-center gap-3 p-2 pl-4 bg-white/90 backdrop-blur-xl border border-white/20 shadow-[0_0_20px_12px_rgba(0,0,0,0.1)] rounded-full transition-all hover:shadow-[0_8px_40px_-8px_rgba(0,0,0,0.15)] focus-within:ring-2 focus-within:ring-blue-100"
            >


                {/* Input Field */}
                <input
                    ref={inputRef}
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Ask the agent to generate code, write a brief, or analyze context..."
                    disabled={isThinking}
                    className="flex-1 bg-transparent border-none outline-none text-sm text-gray-700 placeholder-gray-400 font-medium py-3"
                />

                {/* Send Button */}
                <button
                    type="submit"
                    disabled={!message.trim() || isThinking}
                    className={`
                        w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200
                        ${message.trim() && !isThinking
                            ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md transform hover:scale-105'
                            : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        }
                    `}
                >
                    <ArrowUp size={20} />
                </button>
            </form>
        </div>
    );
};

export default ChatInputV2;
