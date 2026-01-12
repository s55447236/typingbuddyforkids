
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { GameLetter, Projectile, WordData, Finger } from '../types';
import { KEY_X_MAP, KEYBOARD_LAYOUT, FINGER_MAP, FINGER_COLORS } from '../constants';
import HandIllustrations from './HandIllustrations';

interface FallingGameProps {
  wordList: WordData[];
  onScoreChange: (delta: number) => void;
  onTargetKeyUpdate: (key: string) => void;
}

const FallingGame: React.FC<FallingGameProps> = ({ wordList, onScoreChange, onTargetKeyUpdate }) => {
  const [letters, setLetters] = useState<GameLetter[]>([]);
  const [projectiles, setProjectiles] = useState<Projectile[]>([]);
  const [activeKeys, setActiveKeys] = useState<Set<string>>(new Set());
  const [isPaused, setIsPaused] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  
  const lastSpawnRef = useRef(0);
  const gameLoopRef = useRef<number>(null);

  // Safety Line threshold (percentage from top)
  const SAFETY_LINE_Y = 75;

  // Determine the current target: the letter closest to the bottom (shield)
  const targetLetter = useMemo(() => {
    if (isPaused || isGameOver) return null;
    const falling = letters.filter(l => l.status === 'falling');
    if (falling.length === 0) return null;
    return falling.reduce((prev, curr) => (curr.y > prev.y ? curr : prev));
  }, [letters, isPaused, isGameOver]);

  const targetKey = targetLetter?.char || "";
  const targetFinger = targetKey ? FINGER_MAP[targetKey] : null;

  useEffect(() => {
    onTargetKeyUpdate(targetKey);
  }, [targetKey, onTargetKeyUpdate]);

  const spawnLetter = useCallback(() => {
    if (isPaused || isGameOver) return;
    const randomWord = wordList[Math.floor(Math.random() * wordList.length)];
    const char = randomWord.text[Math.floor(Math.random() * randomWord.text.length)].toUpperCase();
    const id = Math.random().toString(36).substr(2, 9);
    const x = KEY_X_MAP[char] || 50;
    const speed = 0.15 + Math.random() * 0.25;

    setLetters(prev => [...prev, { id, char, x, y: -10, speed, status: 'falling' }]);
  }, [wordList, isPaused, isGameOver]);

  const fireProjectile = useCallback((key: string) => {
    if (isPaused || isGameOver) return;
    
    const targets = letters.filter(l => l.char === key && l.status === 'falling').sort((a, b) => b.y - a.y);
    const startX = KEY_X_MAP[key] || 50;
    
    setActiveKeys(prev => new Set(prev).add(key));
    setTimeout(() => {
      setActiveKeys(prev => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }, 100);

    if (targets.length > 0) {
      const target = targets[0];
      const projectileId = Math.random().toString(36).substr(2, 9);
      setProjectiles(prev => [...prev, {
        id: projectileId,
        x: startX,
        y: 85,
        targetId: target.id,
        char: key
      }]);
    }
  }, [letters, isPaused, isGameOver]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsPaused(prev => !prev);
      return;
    }
    const key = e.key.toUpperCase();
    if (key.length !== 1) return;
    fireProjectile(key);
  }, [fireProjectile]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const resetGame = () => {
    setLetters([]);
    setProjectiles([]);
    setIsPaused(false);
    setIsGameOver(false);
    lastSpawnRef.current = Date.now();
  };

  useEffect(() => {
    const update = () => {
      if (isPaused || isGameOver) {
        gameLoopRef.current = requestAnimationFrame(update);
        return;
      }

      const now = Date.now();

      if (now - lastSpawnRef.current > 2000) {
        spawnLetter();
        lastSpawnRef.current = now;
      }

      setProjectiles(prevProj => {
        return prevProj.map(p => ({ ...p, y: p.y - 7 }))
          .filter(p => p.y > -10);
      });

      setLetters(prevLetters => {
        let nextLetters = prevLetters.map(l => {
          if (l.status === 'falling') {
            return { ...l, y: l.y + l.speed };
          }
          return l;
        });

        const failedLetters = nextLetters.filter(l => l.y > 85 && l.status === 'falling');
        if (failedLetters.length > 0) {
          onScoreChange(-50 * failedLetters.length);
          nextLetters = nextLetters.filter(l => l.y <= 85);
          // Optional: Add Game Over logic if score < 0 or too many misses
        }

        return nextLetters;
      });

      setProjectiles(prevProj => {
        const remainingProj: Projectile[] = [];
        prevProj.forEach(p => {
          let hit = false;
          setLetters(prevL => {
            return prevL.map(l => {
              if (l.id === p.targetId && l.status === 'falling') {
                const distY = Math.abs(l.y - p.y);
                const distX = Math.abs(l.x - p.x);
                if (distY < 6 && distX < 3) {
                  hit = true;
                  onScoreChange(100);
                  return { ...l, status: 'shattering' };
                }
              }
              return l;
            });
          });
          if (!hit) remainingProj.push(p);
        });
        return remainingProj;
      });

      setLetters(prev => prev.filter(l => l.status === 'falling'));
      gameLoopRef.current = requestAnimationFrame(update);
    };

    gameLoopRef.current = requestAnimationFrame(update);
    return () => {
      if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [spawnLetter, onScoreChange, isPaused, isGameOver]);

  const renderGameKey = (key: string) => {
    const finger = FINGER_MAP[key];
    const fingerColor = FINGER_COLORS[finger] || 'bg-slate-700';
    const isActive = activeKeys.has(key);
    const isTarget = targetKey === key;
    
    return (
      <div 
        key={key}
        className={`
          w-8 h-8 md:w-11 md:h-11 rounded-lg border flex items-center justify-center text-sm font-black transition-all duration-75
          ${isActive 
            ? 'bg-white text-slate-950 scale-125 z-50 shadow-[0_0_25px_white] border-white' 
            : isTarget 
              ? `${fingerColor} text-white shadow-[0_0_15px_${fingerColor.replace('bg-', '')}] animate-pulse ring-2 ring-white z-40`
              : `${fingerColor}/10 text-white/30 border-slate-700`}
        `}
      >
        {key}
      </div>
    );
  };

  return (
    <div className="relative w-full h-[750px] bg-slate-950 rounded-[3rem] border-[14px] border-slate-800 shadow-2xl overflow-hidden cursor-none flex flex-col">
      {/* Game Viewport */}
      <div className="relative flex-grow overflow-hidden">
        {/* CRT Scanline Effect */}
        <div className="absolute inset-0 pointer-events-none opacity-25 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-50 bg-[length:100%_2px,3px_100%]"></div>
        
        {/* Control UI - Top Bar */}
        <div className="absolute top-6 left-6 right-6 flex justify-between items-center z-[60]">
           <button 
             onClick={() => setIsPaused(prev => !prev)}
             className="w-12 h-12 bg-slate-800/80 hover:bg-sky-500 text-white rounded-xl flex items-center justify-center transition-all border border-slate-700 shadow-lg"
             title="Pause Game (Esc)"
           >
             <i className={`fas ${isPaused ? 'fa-play' : 'fa-pause'}`}></i>
           </button>
           <button 
             onClick={() => setIsGameOver(true)}
             className="px-4 h-12 bg-slate-800/80 hover:bg-rose-500 text-white rounded-xl flex items-center gap-2 transition-all border border-slate-700 shadow-lg font-black text-xs uppercase tracking-widest"
           >
             <i className="fas fa-stop"></i>
             End
           </button>
        </div>

        {/* Overlays */}
        {(isPaused || isGameOver) && (
          <div className="absolute inset-0 z-[100] bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center p-12 text-center">
            <div className="w-24 h-24 bg-sky-500 rounded-3xl flex items-center justify-center text-white text-4xl shadow-2xl shadow-sky-500/50 mb-8 animate-bounce">
              <i className={`fas ${isGameOver ? 'fa-trophy' : 'fa-gamepad'}`}></i>
            </div>
            <h2 className="text-5xl font-black text-white uppercase tracking-[0.2em] mb-4">
              {isGameOver ? 'Game Over' : 'Paused'}
            </h2>
            <p className="text-slate-400 font-bold max-w-xs mb-10 leading-relaxed uppercase text-xs tracking-widest">
              {isGameOver ? 'Mission complete! Ready for the next round?' : 'Take a deep breath and jump back in when you are ready!'}
            </p>
            <div className="flex gap-4">
              {isGameOver ? (
                <button 
                  onClick={resetGame}
                  className="px-10 py-4 bg-sky-500 hover:bg-sky-400 text-white rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl shadow-sky-500/20 active:scale-95"
                >
                  Restart
                </button>
              ) : (
                <>
                  <button 
                    onClick={() => setIsPaused(false)}
                    className="px-10 py-4 bg-emerald-500 hover:bg-emerald-400 text-white rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl shadow-emerald-500/20 active:scale-95"
                  >
                    Resume
                  </button>
                  <button 
                    onClick={resetGame}
                    className="px-10 py-4 bg-slate-800 hover:bg-slate-700 text-white rounded-2xl font-black uppercase tracking-widest transition-all shadow-xl active:scale-95"
                  >
                    Reset
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Safety Line */}
        <div 
          className="absolute w-full border-t-2 border-dashed border-rose-500/40 flex items-center justify-center z-10"
          style={{ top: `${SAFETY_LINE_Y}%` }}
        >
          <span className="text-[11px] text-rose-500 font-black uppercase tracking-[0.5em] bg-slate-950 px-6 -mt-2.5">
            DANGER THRESHOLD
          </span>
        </div>

        {/* Alignment Guides */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none">
          {Object.values(KEY_X_MAP).map((x, i) => (
            <div key={i} className="absolute h-full w-px bg-sky-400" style={{ left: `${x}%` }}></div>
          ))}
        </div>

        {/* Letters */}
        {letters.map(letter => {
          const isTarget = letter.id === targetLetter?.id;
          return (
            <div 
              key={letter.id}
              className="absolute -translate-x-1/2 flex flex-col items-center z-30 transition-transform duration-75"
              style={{ left: `${letter.x}%`, top: `${letter.y}%` }}
            >
              <div className={`
                w-14 h-14 bg-slate-900 rounded-xl border-4 flex items-center justify-center text-white font-mono text-3xl font-black shadow-xl
                ${isTarget ? 'scale-110' : 'scale-100'}
                ${letter.y > SAFETY_LINE_Y ? 'border-rose-500 shadow-rose-500/30 text-rose-400' : isTarget ? 'border-sky-400 shadow-sky-400/20' : 'border-slate-700 opacity-80'}
              `}>
                {letter.char}
              </div>
              {isTarget && (
                 <div className="mt-2 w-3 h-3 bg-sky-400 rounded-full animate-ping"></div>
              )}
            </div>
          );
        })}

        {/* Projectiles */}
        {projectiles.map(proj => (
          <div 
            key={proj.id}
            className="absolute w-2 h-16 bg-gradient-to-t from-sky-400 via-sky-200 to-white rounded-full shadow-[0_0_25px_#38bdf8] z-40 -translate-x-1/2"
            style={{ left: `${proj.x}%`, top: `${proj.y}%` }}
          />
        ))}

        {letters.length === 0 && !isGameOver && !isPaused && (
          <div className="absolute inset-0 flex items-center justify-center">
            <p className="text-slate-800 font-black text-3xl tracking-[1.5em] uppercase opacity-30 animate-pulse">Scanning...</p>
          </div>
        )}
      </div>

      {/* Integrated Arcade Keyboard Console with Hands */}
      <div className="bg-slate-900 border-t-8 border-slate-800 p-8 flex flex-row items-end justify-between gap-4 relative shadow-[inner_0_15px_40px_rgba(0,0,0,0.8)]">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-transparent via-sky-500/70 to-transparent"></div>
        
        {/* Left Hand Illustration */}
        <div className="hidden md:block opacity-80 transform scale-90 origin-bottom-left mb-2">
           <HandIllustrations side="left" activeFinger={targetFinger} />
        </div>

        {/* Keyboard Center */}
        <div className="flex flex-col items-center gap-2 mb-4">
          <div className="flex flex-col items-center gap-2">
            {KEYBOARD_LAYOUT.map((row, idx) => (
              <div key={idx} className="flex gap-1.5" style={{ marginLeft: `${idx * 1.5}rem` }}>
                {row.map(renderGameKey)}
              </div>
            ))}
          </div>
          <div className="mt-6 text-[11px] text-slate-500 font-black uppercase tracking-[0.5em]">Arcade Shield Console</div>
        </div>

        {/* Right Hand Illustration */}
        <div className="hidden md:block opacity-80 transform scale-90 origin-bottom-right mb-2">
           <HandIllustrations side="right" activeFinger={targetFinger} />
        </div>
      </div>
    </div>
  );
};

export default FallingGame;
