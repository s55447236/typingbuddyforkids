
import React, { useState, useEffect, useCallback, useRef } from 'react';
import VirtualKeyboard from './components/VirtualKeyboard';
import TypingDisplay from './components/TypingDisplay';
import WordFeedback from './components/WordFeedback';
import FallingGame from './components/FallingGame';
import { WordData, TypingStats, FeedbackItem, FeedbackGrade, AppMode } from './types';
import { DEFAULT_WORDS } from './constants';
import { fetchWordList } from './services/geminiService';

const App: React.FC = () => {
  const [appMode, setAppMode] = useState<AppMode>('PRACTICE');
  const [wordList, setWordList] = useState<WordData[]>(DEFAULT_WORDS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [typedText, setTypedText] = useState("");
  const [loading, setLoading] = useState(false);
  const [lastFeedback, setLastFeedback] = useState<FeedbackItem | null>(null);
  const [targetChar, setTargetChar] = useState("");
  const [gameScore, setGameScore] = useState(0);
  const [stats, setStats] = useState<TypingStats>({
    accuracy: 100,
    wpm: 0,
    correctChars: 0,
    totalChars: 0,
    startTime: null
  });

  const wordStartTimeRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const currentWordData = wordList[currentIndex] || DEFAULT_WORDS[0];

  useEffect(() => {
    if (appMode === 'PRACTICE') {
      setTargetChar(currentWordData.text[typedText.length] || "");
    }
  }, [appMode, currentWordData, typedText]);

  const calculateStats = useCallback((correct: number, total: number, start: number | null) => {
    if (!start) return { accuracy: 100, wpm: 0 };
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 100;
    const minutes = (Date.now() - start) / 60000;
    const wpm = Math.round((correct / 5) / (minutes || 0.01));
    return { accuracy, wpm };
  }, []);

  const triggerWordFeedback = useCallback((durationMs: number, length: number) => {
    const wpm = (length / 5) / (durationMs / 60000);
    
    let text = "GOOD!";
    let grade: FeedbackGrade = "GOOD";

    if (wpm > 50) {
      text = "PERFECT!!!";
      grade = "PERFECT";
    } else if (wpm > 35) {
      text = "COOL!";
      grade = "COOL";
    } else if (wpm > 20) {
      text = "GREAT!";
      grade = "GREAT";
    }

    setLastFeedback({
      id: Date.now(),
      text,
      grade,
      timestamp: Date.now()
    });
  }, []);

  const handleInput = useCallback((key: string) => {
    if (loading || appMode === 'GAME') return;

    const now = Date.now();
    let newStartTime = stats.startTime;
    if (!newStartTime) newStartTime = now;
    
    if (!wordStartTimeRef.current) {
      wordStartTimeRef.current = now;
    }

    const expectedChar = currentWordData.text[typedText.length];

    if (key.toLowerCase() === expectedChar?.toLowerCase()) {
      const newTyped = typedText + expectedChar;
      setTypedText(newTyped);
      
      const newTotal = stats.totalChars + 1;
      const newCorrect = stats.correctChars + 1;
      const { accuracy, wpm } = calculateStats(newCorrect, newTotal, newStartTime);
      
      setStats({
        ...stats,
        startTime: newStartTime,
        totalChars: newTotal,
        correctChars: newCorrect,
        accuracy,
        wpm
      });

      if (newTyped === currentWordData.text) {
        if (wordStartTimeRef.current) {
          triggerWordFeedback(now - wordStartTimeRef.current, currentWordData.text.length);
        }
        wordStartTimeRef.current = null;

        setTimeout(() => {
          setTypedText("");
          setCurrentIndex(prev => (prev + 1) % wordList.length);
        }, 300);
      }
    } else if (key !== "Shift" && key !== "Alt" && key !== "Control" && key !== "Tab") {
      const newTotal = stats.totalChars + 1;
      const { accuracy, wpm } = calculateStats(stats.correctChars, newTotal, newStartTime);
      setStats({
        ...stats,
        startTime: newStartTime,
        totalChars: newTotal,
        accuracy,
        wpm
      });
    }
  }, [typedText, currentWordData, stats, wordList.length, calculateStats, loading, triggerWordFeedback, appMode]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (appMode === 'GAME') return; 
    if (e.key.length === 1 || e.key === " ") {
      e.preventDefault();
      handleInput(e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      setTypedText(prev => prev.slice(0, -1));
    }
  }, [handleInput, appMode]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const loadNewCategory = async (cat: string) => {
    setLoading(true);
    try {
      const newList = await fetchWordList(cat);
      if (newList.length > 0) {
        setWordList(newList);
        setCurrentIndex(0);
        setTypedText("");
        wordStartTimeRef.current = null;
        setStats({
          accuracy: 100,
          wpm: 0,
          correctChars: 0,
          totalChars: 0,
          startTime: null
        });
        setGameScore(0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleScoreChange = useCallback((delta: number) => {
    setGameScore(prev => prev + delta);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center max-w-7xl mx-auto px-4 sm:px-6 py-6" ref={containerRef}>
      {/* Premium Navigation Header */}
      <nav className="w-full flex flex-col lg:flex-row items-center justify-between gap-6 mb-12 glass-panel neo-shadow rounded-3xl p-5 px-8">
        <div className="flex items-center gap-4 group cursor-default">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:rotate-12 transition-transform">
            <i className="fas fa-keyboard text-xl"></i>
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 leading-tight">TYPING PRO</h1>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em]">Beginner Academy</p>
          </div>
        </div>

        {/* Segmented Mode Selector */}
        <div className="bg-slate-100 p-1.5 rounded-2xl flex items-center shadow-inner">
          <button 
            onClick={() => setAppMode('PRACTICE')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${appMode === 'PRACTICE' ? 'bg-white text-blue-600 shadow-md scale-[1.02]' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <i className="fas fa-graduation-cap"></i>
            Practice
          </button>
          <button 
            onClick={() => setAppMode('GAME')}
            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${appMode === 'GAME' ? 'bg-white text-amber-600 shadow-md scale-[1.02]' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <i className="fas fa-rocket"></i>
            Arcade
          </button>
        </div>

        {/* Dynamic Stats Pill */}
        <div className="flex items-center gap-8 bg-white/50 px-6 py-2 rounded-2xl border border-white">
          {appMode === 'PRACTICE' ? (
            <>
              <div className="flex flex-col items-center">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Accuracy</span>
                <span className="text-lg font-extrabold text-blue-600">{stats.accuracy}%</span>
              </div>
              <div className="w-px h-8 bg-slate-200"></div>
              <div className="flex flex-col items-center">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Speed</span>
                <span className="text-lg font-extrabold text-emerald-600">{stats.wpm} <span className="text-[10px]">WPM</span></span>
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Global Score</span>
              <span className="text-lg font-extrabold text-amber-500 flex items-center gap-2">
                <i className="fas fa-star text-xs"></i> {gameScore}
              </span>
            </div>
          )}
        </div>
      </nav>

      <WordFeedback feedback={lastFeedback} />

      {/* Main Experience Area */}
      <main className="w-full flex flex-col items-center flex-grow">
        {loading ? (
          <div className="w-full flex flex-col items-center justify-center py-40 glass-panel neo-shadow rounded-[3rem]">
             <div className="relative w-20 h-20 mb-10">
                <div className="absolute inset-0 border-4 border-blue-50 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
             </div>
             <p className="text-slate-400 font-bold uppercase tracking-widest text-sm animate-pulse">Loading Academy Content...</p>
          </div>
        ) : (
          <div className="w-full max-w-5xl transition-all duration-500">
            {appMode === 'PRACTICE' ? (
              <div className="space-y-12">
                <TypingDisplay 
                  currentWord={currentWordData.text} 
                  typedText={typedText} 
                  category={currentWordData.category}
                />
                <VirtualKeyboard 
                  targetKey={targetChar} 
                  onKeyClick={handleInput}
                />
              </div>
            ) : (
              <div className="neo-shadow rounded-[3rem] overflow-hidden">
                <FallingGame 
                  wordList={wordList}
                  onScoreChange={handleScoreChange}
                  onTargetKeyUpdate={setTargetChar}
                />
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modern Footer Navigation */}
      <footer className="w-full mt-16 max-w-5xl space-y-8 pb-12">
        <div className="glass-panel neo-shadow p-6 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-indigo-50 text-indigo-500 rounded-xl flex items-center justify-center">
                <i className="fas fa-layer-group text-sm"></i>
             </div>
             <span className="text-sm font-extrabold text-slate-600 uppercase tracking-wider">Learning Modules:</span>
          </div>
          
          <div className="flex flex-wrap justify-center gap-2">
            {['Animals', 'Colors', 'Fruit', 'Space', 'Ocean'].map(cat => (
              <button
                key={cat}
                onClick={() => loadNewCategory(cat)}
                disabled={loading}
                className="group relative px-6 py-2.5 bg-white hover:bg-slate-900 hover:text-white transition-all rounded-xl border border-slate-200 font-bold text-xs uppercase tracking-widest disabled:opacity-50 active:scale-95"
              >
                {cat}
                <span className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-full scale-0 group-hover:scale-100 transition-transform"></span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white/40 p-6 rounded-3xl border border-white flex gap-4 items-start">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
               <i className="fas fa-check-circle text-xs"></i>
            </div>
            <div>
              <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest mb-1">Finger Guide</h4>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">The colorful highlights on the keyboard match the hand indicators to help you build muscle memory.</p>
            </div>
          </div>
          <div className="bg-white/40 p-6 rounded-3xl border border-white flex gap-4 items-start">
            <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
               <i className="fas fa-bolt text-xs"></i>
            </div>
            <div>
              <h4 className="text-[11px] font-black text-slate-800 uppercase tracking-widest mb-1">Arcade Rules</h4>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">Defend your console from falling letters! Press the key when it's in range to fire a laser and earn bonus points.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
