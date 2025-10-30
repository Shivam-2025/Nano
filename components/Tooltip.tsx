import React from 'react';

interface TooltipProps {
  children: React.ReactNode;
  text: React.ReactNode;
  position?: 'top' | 'bottom';
}

export const Tooltip: React.FC<TooltipProps> = ({ children, text, position = 'top' }) => {
  const positionClasses = {
    top: 'bottom-full mb-2',
    bottom: 'top-full mt-2',
  };

  const transformClasses = {
    top: 'group-hover:translate-y-0 -translate-y-1',
    bottom: 'group-hover:translate-y-0 translate-y-1',
  }

  return (
    <div className="relative flex items-center group">
      {children}
      <div 
        className={`
          absolute w-max bg-gray-800 dark:bg-slate-700 text-white text-xs rounded-md py-1 px-2 
          opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none 
          transform group-hover:scale-100 scale-95
          ${positionClasses[position]}
          ${transformClasses[position]}
          left-1/2 -translate-x-1/2
          text-center
        `}
      >
        {text}
      </div>
    </div>
  );
};