/**
 * ChatInterface - Main container for Chat V2 system
 * Orchestrates the floating input and sliding overlay.
 */
import React, { useState, useEffect, useRef } from 'react';
import ChatInputV2 from './ChatInputV2';
import ChatOverlay from './ChatOverlay';
import { ChatMessage } from '../../types';

interface Props {
    messages: ChatMessage[];
    onSend: (message: string) => void;
    isThinking: boolean;
}

const ChatInterface: React.FC<Props> = ({ messages, onSend, isThinking }) => {
    // State for overlay visibility
    const [showOverlay, setShowOverlay] = useState(false);

    // Auto-show when thinking starts or new messages arrive
    useEffect(() => {
        if (isThinking || messages.length > 0) {
            setShowOverlay(true);
        }
    }, [isThinking, messages.length]);

    // Keyboard shortcut (Ctrl+K / Cmd+K) to toggle
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setShowOverlay(prev => !prev);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    // Auto-focus input on mount
    const inputRef = useRef<HTMLInputElement>(null);
    useEffect(() => {
        // Optional: auto-focus logic
    }, []);

    return (
        <div className="fixed bottom-8 left-0 right-0 z-[100] flex flex-col items-center pointer-events-none">
            {/* 
               Overlay must be rendered BEFORE (visually above in Y-axis) the input.
               Since flex-col flows down, we put overlay first, but it is fixed/absolute positioned in its own component 
               relative to screen or this container? 
               
               Actually, ChatOverlay handles its own positioning (fixed bottom-24).
               So we just render it here. pointer-events-auto ensures interaction works.
            */}
            <div className="pointer-events-auto w-full">
                <ChatOverlay
                    messages={messages}
                    visible={showOverlay}
                    isThinking={isThinking}
                />
            </div>

            <div className="pointer-events-auto w-full mt-2">
                <ChatInputV2
                    onSend={onSend}
                    isThinking={isThinking}
                    inputRef={inputRef}
                />
            </div>
        </div>
    );
};

export default ChatInterface;
