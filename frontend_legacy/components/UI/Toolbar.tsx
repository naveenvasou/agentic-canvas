import React from 'react';
import { MousePointer2, Hand, Upload } from 'lucide-react';
import { InteractionMode } from '../../types';

interface Props {
  mode: InteractionMode;
  onModeChange: (mode: InteractionMode) => void;
  onUpload: () => void;
}

const Toolbar: React.FC<Props> = ({ mode, onModeChange, onUpload }) => {
  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md border border-gray-200 shadow-xl rounded-full p-1.5 flex items-center gap-1 z-50">
      <button
        onClick={() => onModeChange(InteractionMode.SELECT)}
        className={`p-3 rounded-full transition-all duration-200 flex items-center gap-2 ${
          mode === InteractionMode.SELECT
            ? 'bg-gray-900 text-white shadow-md'
            : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
        }`}
        title="Select & Move (V)"
      >
        <MousePointer2 size={18} />
        {mode === InteractionMode.SELECT && <span className="text-xs font-semibold pr-1">Select</span>}
      </button>

      <button
        onClick={() => onModeChange(InteractionMode.PAN)}
        className={`p-3 rounded-full transition-all duration-200 flex items-center gap-2 ${
          mode === InteractionMode.PAN
            ? 'bg-gray-900 text-white shadow-md'
            : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
        }`}
        title="Pan Canvas (H)"
      >
        <Hand size={18} />
        {mode === InteractionMode.PAN && <span className="text-xs font-semibold pr-1">Pan</span>}
      </button>

      <div className="w-px h-6 bg-gray-200 mx-1"></div>

      <button
        onClick={onUpload}
        className="p-3 rounded-full text-gray-500 hover:bg-blue-50 hover:text-blue-600 transition-all duration-200"
        title="Upload Context"
      >
        <Upload size={18} />
      </button>
    </div>
  );
};

export default Toolbar;