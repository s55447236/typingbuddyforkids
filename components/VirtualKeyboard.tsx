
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
    
    // Non-target keys are semi-transparent to keep the UI clean but still show the finger zones
    // Target key is full opacity with a pulse and shadow
    const bgClass = isTarget 
      ? `${fingerColor} text-white shadow-2xl scale-110 z-20 ring-4 ring-white` 
      : `${fingerColor}/20 text-slate-700 border-transparent hover:bg-opacity-40`;

    return (
      <button
        key={key}
        onClick={() => onKeyClick(key)}
        className={`
          w-10 h-10 md:w-14 md:h-14 flex items-center justify-center rounded-xl text-lg font-black border-2 transition-all duration-75
          active:scale-90 cursor-pointer select-none
          ${bgClass}
          ${isTarget ? 'animate-[pulse_1s_infinite]' : ''}
        `}
      >
        {key}
      </button>
    );
  };

  return (
    <div className="w-full flex flex-col items-center gap-6 py-8 px-4 bg-white rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50">
      <div className="text-slate-400 font-black text-xs uppercase tracking-[0.2em] flex items-center gap-2 mb-2">
        <span className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px]">
          <i className="fas fa-info"></i>
        </span>
        Colors show you which finger to use!
      </div>

      <div className="flex flex-col lg:flex-row items-center justify-center gap-8 w-full max-w-6xl">
        {/* Left Hand */}
        <div className="hidden lg:block shrink-0">
          <HandIllustrations side="left" activeFinger={currentFinger} />
        </div>

        {/* Keyboard Center */}
        <div className="flex flex-col items-center gap-2 bg-slate-50 p-6 rounded-[2.5rem] shadow-inner border border-slate-100">
          <div className="flex flex-col items-center gap-2">
            {KEYBOARD_LAYOUT.map((row, idx) => (
              <div key={idx} className="flex gap-1 md:gap-2" style={{ marginLeft: `${idx * 1.2}rem` }}>
                {row.map(renderKey)}
              </div>
            ))}
            <div className="flex gap-2 mt-4 w-full justify-center">
              <button 
                onClick={() => onKeyClick(" ")}
                className={`
                  w-48 h-10 md:w-80 md:h-14 flex items-center justify-center rounded-2xl text-lg font-black border-2 transition-all duration-75
                  active:scale-95 cursor-pointer select-none
                  ${normalizedTarget === ' ' 
                    ? 'bg-blue-400 text-white scale-105 shadow-xl border-white ring-4 ring-white animate-pulse' 
                    : 'bg-blue-400/20 text-blue-800 border-transparent hover:bg-blue-400/30'}
                `}
              >
                SPACE
              </button>
            </div>
          </div>
        </div>

        {/* Right Hand */}
        <div className="hidden lg:block shrink-0">
          <HandIllustrations side="right" activeFinger={currentFinger} />
        </div>

        {/* Mobile Hands Display (smaller) */}
        <div className="flex lg:hidden gap-12 mt-6">
          <HandIllustrations side="left" activeFinger={currentFinger} />
          <HandIllustrations side="right" activeFinger={currentFinger} />
        </div>
      </div>
      
      {/* Finger Legend - Improved for better color context */}
      <div className="mt-6 flex flex-wrap justify-center gap-2 md:gap-4 max-w-4xl">
        {Object.entries(Finger).map(([key, value]) => {
          const isActive = currentFinger === value;
          return (
            <div 
              key={key} 
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl transition-all duration-300 border ${isActive ? `${FINGER_COLORS[value as Finger]} text-white shadow-lg border-white scale-105` : 'bg-slate-50 border-slate-100 text-slate-400'}`}
            >
              <div className={`w-3 h-3 rounded-full ${isActive ? 'bg-white' : FINGER_COLORS[value as Finger]}`} />
              <span className={`text-[10px] md:text-xs font-black whitespace-nowrap uppercase tracking-tighter`}>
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
