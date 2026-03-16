import React from 'react';
import { CanvasItem } from '../../types';
import { FileText, Image as ImageIcon, Link2, StickyNote, MoreHorizontal } from 'lucide-react';

const ContextBlock: React.FC<{ item: CanvasItem }> = ({ item }) => {
  const Icon = item.meta?.type === 'image' ? ImageIcon : FileText;

  return (
    <div className="w-[320px] bg-white rounded-3xl shadow-lg border border-gray-100/50 p-1 group hover:shadow-xl transition-all duration-300">
      <div className="p-5 flex flex-col gap-4">
        <div className="flex items-start justify-between">
          <div className="flex gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-500 group-hover:text-gray-800 transition-colors">
              <Icon size={18} />
            </div>
            <div>
              <h4 className="font-semibold text-gray-800 text-sm leading-snug">{item.title}</h4>
              <p className="text-[11px] text-gray-400 mt-0.5 font-medium">Updated 2h ago</p>
            </div>
          </div>
          <button className="text-gray-300 hover:text-gray-600 transition-colors">
            <MoreHorizontal size={16} />
          </button>
        </div>

        {/* Content Preview */}
        <div className="bg-gray-50/50 rounded-xl p-3 border border-gray-100">
          {item.meta?.type === 'image' ? (
            <img src={item.content} alt={item.title} className="w-full h-24 object-cover rounded-lg opacity-80 hover:opacity-100 transition-opacity" />
          ) : (
            <p className="text-xs text-gray-500 leading-relaxed line-clamp-3">
              {item.content}
            </p>
          )}
        </div>

        {/* Skeleton / Loading lines for visual effect like in reference */}
        <div className="space-y-1.5 px-1">
          <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full w-2/3 bg-gray-200/50 rounded-full" />
          </div>
          <div className="h-1.5 w-3/4 bg-gray-100 rounded-full" />
        </div>
      </div>
    </div>
  );
};

export default ContextBlock;