
import React from 'react';

interface TypingDisplayProps {
  currentWord: string;
  typedText: string;
  category: string;
}

const TypingDisplay: React.FC<TypingDisplayProps> = ({ currentWord, typedText, category }) => {
  return (
    <div className="relative flex flex-col items-center justify-center py-20 px-10 glass-panel neo-shadow rounded-[3rem] min-h-[380px] overflow-hidden group">
      {/* Decorative floating shapes */}
      <div className="absolute top-10 right-10 w-24 h-24 bg-blue-400/5 rounded-full blur-3xl group-hover:bg-blue-400/10 transition-colors"></div>
      <div className="absolute bottom-10 left-10 w-32 h-32 bg-indigo-400/5 rounded-full blur-3xl group-hover:bg-indigo-400/10 transition-colors"></div>
      
      <div className="mb-10 z-10">
        <span className="px-5 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.3em] shadow-lg shadow-slate-900/20">
          <i className="fas fa-tag mr-2 text-slate-400"></i>
          {category}
        </span>
      </div>
      
      <div className="flex text-7xl md:text-9xl font-extrabold tracking-tighter custom-mono z-10">
        {currentWord.split('').map((char, index) => {
          let colorClass = "text-slate-200"; // Un-typed
          let decoration = "";
          
          if (index < typedText.length) {
            colorClass = typedText[index] === char ? "text-emerald-500" : "text-rose-500";
          } else if (index === typedText.length) {
            colorClass = "text-blue-500 drop-shadow-[0_0_15px_rgba(59,130,246,0.3)]";
            decoration = "after:content-[''] after:absolute after:-bottom-4 after:left-1/2 after:-translate-x-1/2 after:w-8 after:h-1.5 after:bg-blue-500 after:rounded-full after:animate-pulse";
          }
          
          return (
            <span key={index} className={`relative px-1 ${colorClass} transition-all duration-300 ${decoration}`}>
              {char === ' ' ? '\u00A0' : char}
            </span>
          );
        })}
      </div>

      <div className="mt-16 flex items-center gap-4 text-slate-400 font-bold text-[11px] tracking-[0.3em] uppercase">
        <div className="w-12 h-px bg-slate-100"></div>
        <span>Focus & Type</span>
        <div className="w-12 h-px bg-slate-100"></div>
      </div>
    </div>
  );
};

export default TypingDisplay;
