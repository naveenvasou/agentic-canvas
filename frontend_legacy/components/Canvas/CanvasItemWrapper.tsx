import React, { useState } from 'react';
import { InteractionMode, Position } from '../../types';

interface Props {
  id: string;
  position: Position;
  scale: number;
  mode: InteractionMode;
  onPositionChange: (id: string, newPos: Position) => void;
  children: React.ReactNode;
}

const CanvasItemWrapper: React.FC<Props> = ({ 
  id, 
  position, 
  scale, 
  mode, 
  onPositionChange, 
  children 
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [lastMouse, setLastMouse] = useState({ x: 0, y: 0 });

  const handlePointerDown = (e: React.PointerEvent) => {
    if (mode !== InteractionMode.SELECT) return;
    
    // Stop propagation to prevent canvas panning if somehow enabled
    e.stopPropagation();
    
    setIsDragging(true);
    setLastMouse({ x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    e.stopPropagation();

    const dx = (e.clientX - lastMouse.x) / scale;
    const dy = (e.clientY - lastMouse.y) / scale;

    onPositionChange(id, {
      x: position.x + dx,
      y: position.y + dy,
    });

    setLastMouse({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (isDragging) {
      setIsDragging(false);
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div
      className={`absolute transition-shadow duration-200 ${
        mode === InteractionMode.SELECT ? 'cursor-move' : 'cursor-default'
      }`}
      style={{
        left: position.x,
        top: position.y,
        transform: 'translate(-50%, -50%)', // Maintain center origin logic
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <div className={isDragging ? 'scale-[1.02] transition-transform' : ''}>
        {children}
      </div>
      
      {/* Selection outline when dragging */}
      {isDragging && (
        <div className="absolute inset-0 border-2 border-blue-500 rounded-lg pointer-events-none z-50 opacity-50" />
      )}
    </div>
  );
};

export default CanvasItemWrapper;