/**
 * CanvasToolbar - Floating control bar for the canvas
 * Replicates the reference design with Select/Pan modes and Zoom controls.
 * Horizontal layout positioned at the top-center.
 */
import React from 'react';
import { useReactFlow, useViewport, Panel } from '@xyflow/react';
import { Plus, Minus, Hand } from 'lucide-react';

interface CanvasToolbarProps {
    activeTool: 'select' | 'pan';
    onToolChange: (tool: 'select' | 'pan') => void;
}

const CanvasToolbar: React.FC<CanvasToolbarProps> = ({ activeTool, onToolChange }) => {
    const { zoomIn, zoomOut } = useReactFlow();
    const { zoom } = useViewport();

    /**
     * POSITIONING GUIDE:
     * The <Panel> component controls the placement on the canvas.
     * position="top-center" places it at the top middle.
     * Valid positions: 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'
     *
     * ORIENTATION GUIDE:
     * The `flex` class controls the orientation.
     * `flex-row` (default) = Horizontal Toolbar
     * `flex-col` = Vertical Toolbar
     */
    return (
        <Panel position="top-center" className="mt-6">
            <div className="bg-white/90 backdrop-blur-xl border border-gray-200/50 shadow-xl rounded-full px-3 py-1.5 flex items-center gap-2 transition-all hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
                {/* Add Content Button */}
                <button
                    className="p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 rounded-full transition-colors flex items-center justify-center"
                    title="Add Content"
                    onClick={() => console.log('Add content clicked')}
                >
                    <Plus size={16} />
                </button>

                {/* Divider */}
                <div className="w-px h-5 bg-gray-200" />

                {/* Mode Selectors */}
                <div className="flex items-center gap-0.5">
                    <button
                        onClick={() => onToolChange('select')}
                        className={`p-1.5 rounded-full transition-all duration-200 flex items-center justify-center ${activeTool === 'select'
                                ? 'bg-blue-50 text-blue-600 shadow-sm ring-1 ring-blue-100'
                                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                            }`}
                        title="Select Tool"
                    >
                        <svg
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill={activeTool === 'select' ? "currentColor" : "none"}
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
                            <path d="M13 13l6 6" />
                        </svg>
                    </button>
                    <button
                        onClick={() => onToolChange('pan')}
                        className={`p-1.5 rounded-full transition-all duration-200 flex items-center justify-center ${activeTool === 'pan'
                                ? 'bg-blue-50 text-blue-600 shadow-sm ring-1 ring-blue-100'
                                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
                            }`}
                        title="Pan Tool"
                    >
                        <Hand size={14} />
                    </button>
                </div>

                {/* Divider */}
                <div className="w-px h-5 bg-gray-200" />

                {/* Zoom Controls */}
                <div className="flex items-center gap-1.5">
                    <button
                        onClick={() => zoomOut()}
                        className="p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 rounded-full transition-colors flex items-center justify-center"
                        title="Zoom Out"
                    >
                        <Minus size={14} />
                    </button>

                    <span className="text-xs font-bold text-gray-600 w-9 text-center select-none font-mono">
                        {Math.round(zoom * 100)}%
                    </span>

                    <button
                        onClick={() => zoomIn()}
                        className="p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-900 rounded-full transition-colors flex items-center justify-center"
                        title="Zoom In"
                    >
                        <Plus size={14} />
                    </button>
                </div>
            </div>
        </Panel>
    );
};

export default CanvasToolbar;
