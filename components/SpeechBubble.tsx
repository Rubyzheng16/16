import React from 'react';

interface SpeechBubbleProps {
  message: string;
  position?: 'left' | 'right' | 'top' | 'bottom';
  isHorizontal?: boolean;
}

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({ 
  message, 
  position = 'right',
  isHorizontal = false
}) => {
  const getPositionClasses = () => {
    switch (position) {
      case 'left':
        return 'right-full mr-1 top-0 -translate-y-1/2';
      case 'right':
        return 'left-full ml-2 top-0 -translate-y-1/2';
      case 'top':
        return 'bottom-full mb-2 left-1/2 -translate-x-1/2';
      case 'bottom':
        return 'top-full mt-2 left-1/2 -translate-x-1/2';
      default:
        return 'left-full ml-2 top-1/2 -translate-y-1/2';
    }
  };

  const getArrowClasses = () => {
    switch (position) {
      case 'left':
        return 'right-0 top-1/4 -translate-y-1/2 translate-x-full border-l-pink-300 border-t-transparent border-b-transparent border-r-transparent';
      case 'right':
        return 'left-0 top-1/4 -translate-y-1/2 -translate-x-full border-r-pink-300 border-t-transparent border-b-transparent border-l-transparent';
      case 'top':
        return 'bottom-0 left-1/2 -translate-x-1/2 translate-y-full border-t-pink-300 border-l-transparent border-r-transparent border-b-transparent';
      case 'bottom':
        return 'top-0 left-1/2 -translate-x-1/2 -translate-y-full border-b-pink-300 border-l-transparent border-r-transparent border-t-transparent';
      default:
        return 'left-0 top-1/2 -translate-y-1/2 -translate-x-full border-r-pink-300 border-t-transparent border-b-transparent border-l-transparent';
    }
  };

  const containerClasses = isHorizontal 
    ? 'relative bg-pink-100 border-2 border-pink-300 rounded-2xl px-6 py-3 shadow-lg w-64 h-20 flex items-center justify-center'
    : 'relative bg-pink-100 border-2 border-pink-300 rounded-2xl px-4 py-4 shadow-lg w-40 h-40 flex items-center justify-center';
  
  const textClasses = isHorizontal
    ? 'text-sm font-bold text-pink-800 whitespace-normal text-center leading-tight'
    : 'text-sm font-bold text-pink-800 whitespace-normal text-center leading-tight';

  return (
    <div className={`absolute ${getPositionClasses()} z-50`}>
      <div className={containerClasses}>
        <p className={textClasses} style={{ animation: isHorizontal ? 'textShake 2s ease-in-out infinite' : 'textShake 2s ease-in-out infinite' }}>
          {message}
        </p>
        {/* 箭头 */}
        <div 
          className={`absolute w-0 h-0 border-8 ${getArrowClasses()}`}
        />
      </div>
    </div>
  );
};

