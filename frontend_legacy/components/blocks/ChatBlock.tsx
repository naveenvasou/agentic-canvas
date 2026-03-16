import React from 'react';
import { CanvasItem } from '../../types';
import { User, Bot } from 'lucide-react';

interface Props {
  item: CanvasItem;
}

const ChatBlock: React.FC<Props> = ({ item }) => {
  const isUser = item.meta?.role === 'user';

  return (
    <div className={`flex w-full mb-4 animate-in slide-in-from-bottom-2 duration-300 ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div className={`flex items-start gap-3 max-w-[90%] ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        <div 
          className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center shadow-sm border
            ${isUser ? 'bg-blue-100 border-blue-200 text-blue-700' : 'bg-white border-purple-200 text-purple-700'}
          `}
        >
          {isUser ? <User size={14} /> : <Bot size={14} />}
        </div>

        {/* Bubble */}
        <div 
          className={`relative px-4 py-3 rounded-2xl text-sm shadow-sm border
            ${isUser 
              ? 'bg-blue-600 text-white border-blue-600 rounded-tr-sm' 
              : 'bg-white text-gray-700 border-gray-200 rounded-tl-sm'
            }
          `}
        >
          <div className="whitespace-pre-wrap">{item.content}</div>
        </div>
      </div>
    </div>
  );
};

export default ChatBlock;