
import React from 'react';
import { Finger } from '../types';
import { FINGER_COLORS } from '../constants';

interface HandProps {
  side: 'left' | 'right';
  activeFinger: Finger | null;
}

const HandIllustrations: React.FC<HandProps> = ({ side, activeFinger }) => {
  const isLeft = side === 'left';
  
  const fingerMapping: Record<string, Finger> = isLeft ? {
    pinky: Finger.LeftPinky,
    ring: Finger.LeftRing,
    middle: Finger.LeftMiddle,
    index: Finger.LeftIndex,
    thumb: Finger.Thumb,
  } : {
    index: Finger.RightIndex,
    middle: Finger.RightMiddle,
    ring: Finger.RightRing,
    pinky: Finger.RightPinky,
    thumb: Finger.Thumb,
  };

  const getFingerStyle = (fingerKey: string) => {
    const fingerType = fingerMapping[fingerKey];
    const isActive = activeFinger === fingerType;
    return {
      isActive,
      fingerType
    };
  };

  const renderFinger = (key: string, x: number, y: number, w: number, h: number, rot: number = 0) => {
    const { isActive, fingerType } = getFingerStyle(key);
    const tipColor = FINGER_COLORS[fingerType].replace('bg-', 'fill-');
    
    return (
      <g transform={`rotate(${rot} ${x + w/2} ${y + h/2})`}>
        {/* Main Finger Body */}
        <rect 
          x={x} y={y} width={w} height={h} rx={w/2} 
          className="fill-slate-100 stroke-slate-200 stroke-1"
        />
        {/* Fingertip Highlight (The "Pad") */}
        <circle 
          cx={x + w/2} cy={y + w/2 + 2} r={w/2 - 2}
          className={`transition-all duration-200 ${isActive ? `${tipColor} opacity-100 scale-110` : 'fill-slate-200 opacity-20'}`}
          style={{ filter: isActive ? 'drop-shadow(0 0 6px rgba(0,0,0,0.2))' : 'none' }}
        />
      </g>
    );
  };

  return (
    <div className={`flex flex-col items-center gap-2 ${isLeft ? 'items-end' : 'items-start'}`}>
      <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
        {isLeft ? 'Left Hand' : 'Right Hand'}
      </span>
      <svg 
        viewBox="0 0 120 160" 
        className={`w-28 h-36 md:w-40 md:h-48 ${isLeft ? '' : 'scale-x-[-1]'}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Palm */}
        <path d="M25,95 Q25,145 60,150 Q95,145 95,95 L90,80 Q60,70 30,80 Z" className="fill-slate-50 stroke-slate-200 stroke-1" />
        
        {/* Fingers */}
        {renderFinger('pinky', 15, 50, 14, 45, -5)}
        {renderFinger('ring', 34, 30, 16, 65, -2)}
        {renderFinger('middle', 54, 18, 17, 75)}
        {renderFinger('index', 76, 32, 16, 60, 2)}
        {/* Thumb */}
        {renderFinger('thumb', 98, 90, 18, 35, 45)}
      </svg>
    </div>
  );
};

export default HandIllustrations;
