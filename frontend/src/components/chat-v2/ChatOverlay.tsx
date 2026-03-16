/**
 * ChatOverlay - Sliding glass panel for message history
 * Draggable and Resizable standalone window.
 */
import React, { useRef, useEffect, useState } from 'react';
import { ChatMessage as ChatMessageType } from '../../types';
import ChatMessage from '../chat-v2/ChatMessage';

interface Props {
    messages: ChatMessageType[];
    visible: boolean;
    isThinking: boolean;
}

const ChatOverlay: React.FC<Props> = ({ messages, visible, isThinking }) => {
    const scrollRef = useRef<HTMLDivElement>(null);

    // Default size and position (centered bottom)
    const [position, setPosition] = useState({ x: window.innerWidth / 2 - 300, y: window.innerHeight - 500 });
    const [size, setSize] = useState({ width: 600, height: 400 });
    const [isDragging, setIsDragging] = useState(false);
    const [isResizing, setIsResizing] = useState(false);
    const resizeDirection = useRef<string | null>(null);

    // Initial positioning calculation to center (only run once)
    useEffect(() => {
        // We can allow override or just stick to initial state defaults
    }, []);

    // Auto-scroll logic
    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, isThinking, visible]);

    // Drag Logic
    const handleDragStart = (e: React.PointerEvent) => {
        if (e.target instanceof Element && e.target.closest('.resize-handle')) return;

        // Prevent default browser drag behaviors
        e.preventDefault();

        const target = e.currentTarget as Element;
        target.setPointerCapture(e.pointerId);

        setIsDragging(true);
        const startX = e.clientX;
        const startY = e.clientY;
        const startPos = { ...position };

        const onPointerMove = (evt: PointerEvent) => {
            evt.preventDefault();
            setPosition({
                x: startPos.x + (evt.clientX - startX),
                y: startPos.y + (evt.clientY - startY)
            });
        };

        const onPointerUp = (evt: PointerEvent) => {
            evt.preventDefault();
            setIsDragging(false);
            target.releasePointerCapture(evt.pointerId);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
        };

        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
    };

    // Resize Logic
    const handleResizeStart = (e: React.PointerEvent, dir: string) => {
        e.stopPropagation();
        e.preventDefault();

        const target = e.target as Element;
        target.setPointerCapture(e.pointerId);

        setIsResizing(true);
        resizeDirection.current = dir;

        const startX = e.clientX;
        const startY = e.clientY;
        const startSize = { ...size };
        const startPos = { ...position };

        const onPointerMove = (evt: PointerEvent) => {
            evt.preventDefault();
            const dx = evt.clientX - startX;
            const dy = evt.clientY - startY;

            let newWidth = startSize.width;
            let newHeight = startSize.height;
            let newX = startPos.x;
            let newY = startPos.y;

            if (dir.includes('e')) newWidth = Math.max(300, startSize.width + dx);
            if (dir.includes('s')) newHeight = Math.max(200, startSize.height + dy);
            if (dir.includes('w')) {
                const w = Math.max(300, startSize.width - dx);
                const deltaW = startSize.width - w;
                // Only update X if width actually changed
                if (deltaW !== 0) {
                    newWidth = w;
                    newX = startPos.x + dx; // Simplified: usually x moves by dx
                }
                // Actually correct math:
                // newWidth = startSize.width - dx;
                // if newWidth < 300 => dx is curbed.
                // safe to just use calc:
                const potentialW = startSize.width - dx;
                if (potentialW >= 300) {
                    newWidth = potentialW;
                    newX = startPos.x + dx;
                }
            }
            if (dir.includes('n')) {
                const potentialH = startSize.height - dy;
                if (potentialH >= 200) {
                    newHeight = potentialH;
                    newY = startPos.y + dy;
                }
            }

            setSize({ width: newWidth, height: newHeight });
            setPosition({ x: newX, y: newY });
        };

        const onPointerUp = (evt: PointerEvent) => {
            evt.preventDefault();
            setIsResizing(false);
            resizeDirection.current = null;
            target.releasePointerCapture(evt.pointerId);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
        };

        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
    };

    return (
        <div
            className={`
                fixed z-40 flex flex-col
                transition-[opacity,visibility] duration-300
                ${visible ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}
            `}
            style={{
                left: position.x,
                top: position.y,
                width: size.width,
                height: size.height,
            }}
        >
            {/* Glass Container */}
            <div className="w-full h-full bg-white/20 backdrop-blur-xl border border-white/30 shadow-2xl rounded-3xl overflow-hidden flex flex-col relative group">

                {/* Drag Handle Header */}
                <div
                    className="absolute top-0 left-0 right-0 h-8 bg-white/20 hover:bg-white/40 cursor-move z-20 flex justify-center items-center transition-colors border-b border-white/10"
                    onPointerDown={handleDragStart}
                >
                    <div className="w-12 h-1 rounded-full bg-gray-400/50" />
                </div>

                {/* Resize Handles */}
                {/* Corners */}
                <div className="absolute top-0 left-0 w-4 h-4 cursor-nw-resize resize-handle z-50 hover:bg-blue-500/20 rounded-tl-3xl" onPointerDown={(e) => handleResizeStart(e, 'nw')} />
                <div className="absolute top-0 right-0 w-4 h-4 cursor-ne-resize resize-handle z-50 hover:bg-blue-500/20 rounded-tr-3xl" onPointerDown={(e) => handleResizeStart(e, 'ne')} />
                <div className="absolute bottom-0 left-0 w-4 h-4 cursor-sw-resize resize-handle z-50 hover:bg-blue-500/20 rounded-bl-3xl" onPointerDown={(e) => handleResizeStart(e, 'sw')} />
                <div className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize resize-handle z-50 hover:bg-blue-500/20 rounded-br-3xl" onPointerDown={(e) => handleResizeStart(e, 'se')} />

                {/* Edges */}
                <div className="absolute top-0 left-4 right-4 h-2 cursor-n-resize resize-handle z-40 hover:bg-blue-500/10" onPointerDown={(e) => handleResizeStart(e, 'n')} />
                <div className="absolute bottom-0 left-4 right-4 h-2 cursor-s-resize resize-handle z-40 hover:bg-blue-500/10" onPointerDown={(e) => handleResizeStart(e, 's')} />
                <div className="absolute left-0 top-4 bottom-4 w-2 cursor-w-resize resize-handle z-40 hover:bg-blue-500/10" onPointerDown={(e) => handleResizeStart(e, 'w')} />
                <div className="absolute right-0 top-4 bottom-4 w-2 cursor-e-resize resize-handle z-40 hover:bg-blue-500/10" onPointerDown={(e) => handleResizeStart(e, 'e')} />

                {/* Header Gradient Fade (below drag handle) */}
                <div className="absolute top-8 left-0 right-0 h-4 bg-gradient-to-b from-white/30 to-transparent z-10 pointer-events-none" />

                {/* Scrollable Content */}
                <div
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto p-4 pt-4 space-y-4 scroll-smooth mt-8"
                >
                    {messages.map((item) => (
                        <ChatMessage key={item.id} message={item} />
                    ))}

                    {/* Thinking Indicator */}
                    {isThinking && (
                        <div className="flex w-full mb-2 justify-start animate-pulse opacity-50 px-4">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-gray-100 border border-gray-200"></div>
                                <div className="bg-gray-50 h-8 w-16 rounded-2xl border border-gray-100"></div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ChatOverlay;
