
import React from 'react';

interface TypingDisplayProps {
  currentWord: string;
  typedText: string;
  category: string;
}

const TypingDisplay: React.FC<TypingDisplayProps> = ({ currentWord, typedText, category }) => {
  return (
    <div className="relative flex flex-col items-center justify-center py-16 px-6 bg-white rounded-[3rem] shadow-sm border border-slate-100 min-h-[350px] overflow-hidden">
      <div className="mb-6 z-10">
        <span className="px-6 py-2 bg-sky-50 text-sky-500 rounded-full text-xs font-black uppercase tracking-[0.2em] border border-sky-100">
          {category}
        </span>
      </div>
      
      <div className="flex text-7xl md:text-9xl font-black tracking-widest font-mono z-10">
        {currentWord.split('').map((char, index) => {
          let colorClass = "text-slate-100"; // Un-typed
          let decoration = "";
          
          if (index < typedText.length) {
            colorClass = typedText[index] === char ? "text-emerald-500" : "text-rose-400";
          } else if (index === typedText.length) {
            colorClass = "text-sky-400";
            decoration = "after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-2 after:bg-sky-400/30 after:rounded-full after:animate-pulse";
          }
          
          return (
            <span key={index} className={`relative px-1 ${colorClass} transition-all duration-150 ${decoration}`}>
              {char === ' ' ? '\u00A0' : char}
            </span>
          );
        })}
      </div>

      <div className="mt-12 text-slate-300 font-bold text-sm tracking-widest uppercase flex items-center gap-3">
        <div className="w-8 h-[2px] bg-slate-100"></div>
        Keep typing...
        <div className="w-8 h-[2px] bg-slate-100"></div>
      </div>
    </div>
  );
};

export default TypingDisplay;
