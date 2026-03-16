import React, { useRef, useState } from 'react';
import { Viewport, InteractionMode } from '../../types';

interface Props {
  children: React.ReactNode;
  viewport: Viewport;
  onViewportChange: (newViewport: Viewport) => void;
  mode: InteractionMode;
}

const Canvas: React.FC<Props> = ({ children, viewport, onViewportChange, mode }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [lastMouse, setLastMouse] = useState({ x: 0, y: 0 });

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();

    // Zoom logic: Alt + Scroll
    if (e.altKey) {
      const zoomSensitivity = 0.001;
      const delta = -e.deltaY * zoomSensitivity;
      const newScale = Math.min(Math.max(viewport.scale + delta, 0.1), 3);

      onViewportChange({
        ...viewport,
        scale: newScale
      });
      return;
    }

    // Pan logic
    let deltaX = e.deltaX;
    let deltaY = e.deltaY;

    // Shift + Vertical Scroll = Horizontal Scroll
    // We check if deltaX is 0 to avoid conflicting with trackpads that already provide 2D scrolling
    if (e.shiftKey && deltaX === 0) {
      deltaX = deltaY;
      deltaY = 0;
    }

    onViewportChange({
      ...viewport,
      x: viewport.x - deltaX,
      y: viewport.y - deltaY
    });
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    // Only allow panning in PAN mode
    if (mode !== InteractionMode.PAN) return;

    const isBackground = e.target === containerRef.current || e.target === wrapperRef.current;

    if (e.button === 0 && isBackground) {
      e.preventDefault();
      setIsDragging(true);
      setLastMouse({ x: e.clientX, y: e.clientY });
      containerRef.current?.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (isDragging && mode === InteractionMode.PAN) {
      e.preventDefault();
      const dx = e.clientX - lastMouse.x;
      const dy = e.clientY - lastMouse.y;
      onViewportChange({ ...viewport, x: viewport.x + dx, y: viewport.y + dy });
      setLastMouse({ x: e.clientX, y: e.clientY });
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging) {
      setIsDragging(false);
      containerRef.current?.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`w-full h-full overflow-hidden bg-[#F9FAFB] canvas-grid touch-none select-none`}
      style={{
        cursor: mode === InteractionMode.PAN ? (isDragging ? 'grabbing' : 'grab') : 'default',
        perspective: '1000px'
      }}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* Infinite Dotted Grid Background */}
      <div
        className="absolute inset-0 z-0 origin-top-left pointer-events-none opacity-40"
        style={{
          transform: `scale(${viewport.scale}) translate(${viewport.x}px, ${viewport.y}px)`,
          width: '100%',
          height: '100%',
          backgroundImage: 'radial-gradient(#94A3B8 1.5px, transparent 1.5px)',
          backgroundSize: '24px 24px',
          backgroundPosition: '0 0'
        }}
      />

      <div
        ref={wrapperRef}
        className="origin-center w-full h-full will-change-transform"
        style={{
          transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.scale})`,
        }}
      >
        {/* Render items */}
        {children}
      </div>
    </div>
  );
};

export default Canvas;