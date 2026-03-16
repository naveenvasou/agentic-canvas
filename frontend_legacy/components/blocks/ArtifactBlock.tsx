import React, { useMemo } from 'react';
import { CanvasItem } from '../../types';
import { FileText, MoreHorizontal, Clock, Sparkles } from 'lucide-react';
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import "../Editor/editor.css";

interface ArtifactBlockProps {
  item: CanvasItem;
  isActive?: boolean;
}

const ArtifactBlock: React.FC<ArtifactBlockProps> = ({ item, isActive }) => {
  // Try to parse content as JSON blocks, or fallback to simple text paragraph
  const initialContent = useMemo(() => {
    try {
      return item.content ? JSON.parse(item.content) : undefined;
    } catch {
      return item.content ? [{
        type: "paragraph",
        content: item.content
      }] : undefined;
    }
  }, [item.content]);

  // Create editor
  const editor = useCreateBlockNote({
    initialContent
  });

  return (
    <div className={`
      w-[600px] bg-white rounded-3xl shadow-xl border border-gray-100/50 
      flex flex-col overflow-hidden transition-all duration-300
      ${isActive ? 'ring-2 ring-indigo-500/20 shadow-2xl scale-[1.01]' : 'hover:shadow-2xl'}
    `}>
      {/* Header */}
      <div className="h-14 px-6 border-b border-gray-50 flex items-center justify-between bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600">
            <FileText size={16} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 text-sm leading-tight">{item.title || "Untitled Artifact"}</h3>
            <p className="text-[10px] text-gray-400 font-medium tracking-wide">
              LAST EDITED BY AGENT • {item.meta?.status || 'DRAFT'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {item.meta?.version && (
            <span className="px-2 py-0.5 bg-yellow-100 text-yellow-700 text-[10px] font-bold rounded-full uppercase tracking-wider">
              v{item.meta.version}
            </span>
          )}
          <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
            <Clock size={16} />
          </button>
          <button className="p-1.5 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 transition-colors">
            <MoreHorizontal size={16} />
          </button>
        </div>
      </div>

      {/* Editor Content */}
      <div className="flex-1 bg-white relative min-h-[400px]">
        <div className="py-6 px-2">
          {/* Title inside document */}
          <h1 className="text-3xl font-bold text-gray-900 mb-6 px-12 outline-none" contentEditable suppressContentEditableWarning>
            {item.title}
          </h1>
          <BlockNoteView editor={editor} theme="light" className="min-h-[300px]" />
        </div>
      </div>

      {/* Footer / AI Status */}
      <div className="h-10 bg-gradient-to-r from-indigo-50/50 to-white border-t border-indigo-100/30 flex items-center px-6 gap-2">
        <Sparkles size={12} className="text-indigo-500 animate-pulse" />
        <span className="text-xs font-medium text-indigo-600">AI Copilot active</span>
      </div>
    </div>
  );
};

export default ArtifactBlock;