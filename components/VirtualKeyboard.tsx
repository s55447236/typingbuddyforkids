
import React from 'react';
import { KEYBOARD_LAYOUT, FINGER_MAP, FINGER_COLORS } from '../constants';
import { Finger } from '../types';
import HandIllustrations from './HandIllustrations';

interface VirtualKeyboardProps {
  targetKey: string;
  onKeyClick: (key: string) => void;
}

const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({ targetKey, onKeyClick }) => {
  const normalizedTarget = targetKey.toUpperCase();
  const currentFinger = FINGER_MAP[normalizedTarget] || null;

  const renderKey = (key: string) => {
    const isTarget = normalizedTarget === key;
    const finger = FINGER_MAP[key];
    const fingerColor = FINGER_COLORS[finger] || 'bg-slate-100';
    
    // Non-target keys are clean and subtle
    const bgClass = isTarget 
      ? `${fingerColor} text-white shadow-xl scale-110 z-20 border-white ring-4 ring-white/50` 
      : `bg-white text-slate-600 border-slate-100 hover:border-slate-200 hover:bg-slate-50`;

    return (
      <button
        key={key}
        onClick={() => onKeyClick(key)}
        className={`
          relative w-11 h-11 md:w-16 md:h-16 flex items-center justify-center rounded-2xl text-xl font-extrabold border-2 transition-all duration-200
          active:scale-90 cursor-pointer select-none
          ${bgClass}
          ${isTarget ? 'animate-[bounce_0.8s_infinite]' : ''}
        `}
      >
        {key}
        {!isTarget && (
           <div className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${fingerColor} opacity-40`}></div>
        )}
      </button>
    );
  };

  return (
    <div className="w-full flex flex-col items-center gap-10 py-10 px-8 glass-panel neo-shadow rounded-[3.5rem]">
      <div className="text-slate-400 font-black text-[10px] uppercase tracking-[0.3em] flex items-center gap-3">
        <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
        Target Key Navigation
      </div>

      <div className="flex flex-col xl:flex-row items-center justify-center gap-12 w-full max-w-7xl">
        {/* Left Hand */}
        <div className="hidden xl:block shrink-0 transition-opacity duration-300">
          <HandIllustrations side="left" activeFinger={currentFinger} />
        </div>

        {/* Keyboard Center - Solid Desk Surface Style */}
        <div className="flex flex-col items-center gap-4 bg-slate-100/50 p-8 rounded-[3rem] shadow-inner border border-white">
          <div className="flex flex-col items-center gap-3">
            {KEYBOARD_LAYOUT.map((row, idx) => (
              <div key={idx} className="flex gap-2 md:gap-3" style={{ marginLeft: `${idx * 1.8}rem` }}>
                {row.map(renderKey)}
              </div>
            ))}
            <div className="flex gap-2 mt-4 w-full justify-center">
              <button 
                onClick={() => onKeyClick(" ")}
                className={`
                  w-56 h-12 md:w-96 md:h-16 flex items-center justify-center rounded-3xl text-xl font-black border-2 transition-all duration-300
                  active:scale-95 cursor-pointer select-none
                  ${normalizedTarget === ' ' 
                    ? 'bg-blue-500 text-white scale-[1.02] shadow-2xl border-white ring-4 ring-blue-500/30' 
                    : 'bg-white text-slate-400 border-slate-100 hover:border-slate-200'}
                `}
              >
                SPACE
              </button>
            </div>
          </div>
        </div>

        {/* Right Hand */}
        <div className="hidden xl:block shrink-0 transition-opacity duration-300">
          <HandIllustrations side="right" activeFinger={currentFinger} />
        </div>

        {/* Mobile Viewport Hands */}
        <div className="flex xl:hidden gap-12 mt-4">
          <HandIllustrations side="left" activeFinger={currentFinger} />
          <HandIllustrations side="right" activeFinger={currentFinger} />
        </div>
      </div>
      
      {/* Legend Container */}
      <div className="mt-4 flex flex-wrap justify-center gap-3 max-w-5xl">
        {Object.entries(Finger).map(([key, value]) => {
          const isActive = currentFinger === value;
          const baseColor = FINGER_COLORS[value as Finger].replace('bg-', '');
          return (
            <div 
              key={key} 
              className={`group flex items-center gap-3 px-5 py-2.5 rounded-2xl transition-all duration-500 border ${isActive ? `${FINGER_COLORS[value as Finger]} text-white shadow-xl scale-105 border-white ring-4 ring-white/20` : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'}`}
            >
              <div className={`w-2.5 h-2.5 rounded-full ${isActive ? 'bg-white' : FINGER_COLORS[value as Finger]} shadow-sm`} />
              <span className="text-[10px] font-extrabold whitespace-nowrap uppercase tracking-tighter">
                {value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default VirtualKeyboard;
