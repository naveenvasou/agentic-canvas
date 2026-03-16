import React, { useEffect, useState } from 'react';
import { CanvasItem } from '../../types';
import { Zap, CheckCircle2, Loader2, PenTool } from 'lucide-react';

interface Props {
  item: CanvasItem;
  onExpire?: (id: string) => void;
}

const ActionLogBlock: React.FC<Props> = ({ item, onExpire }) => {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    // Fade out after 4 seconds
    const timer = setTimeout(() => {
      setVisible(false);
    }, 4000);

    // Remove from DOM after fade out
    const removeTimer = setTimeout(() => {
      if (onExpire) onExpire(item.id);
    }, 4500);

    return () => {
      clearTimeout(timer);
      clearTimeout(removeTimer);
    };
  }, [item.id, onExpire]);

  const getIcon = () => {
    switch (item.meta?.actionType) {
      case 'THINKING': return <Loader2 size={12} className="animate-spin" />;
      case 'WRITING': return <PenTool size={12} />;
      case 'DONE': return <CheckCircle2 size={12} />;
      default: return <Zap size={12} />;
    }
  };

  return (
    <div 
      className={`transition-all duration-500 ease-in-out pointer-events-none
        ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}
      `}
    >
      <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-900 text-white rounded-full shadow-lg border border-gray-700/50 backdrop-blur-md">
        <span className="text-emerald-400">
          {getIcon()}
        </span>
        <span className="text-xs font-medium tracking-wide">
          {item.content}
        </span>
      </div>
      {/* Decorative connecting line to target */}
      <div className="absolute top-full left-1/2 w-px h-8 bg-gradient-to-b from-gray-900/50 to-transparent -translate-x-1/2"></div>
    </div>
  );
};

export default ActionLogBlock;