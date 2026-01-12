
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
    <div className="min-h-screen flex flex-col items-center bg-[#f4f7f9] max-w-6xl mx-auto px-4 py-6 md:py-10" ref={containerRef}>
      <header className="w-full mb-8 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-center bg-white p-6 md:p-8 rounded-[3rem] shadow-sm border border-slate-100 gap-6">
          <div className="flex items-center gap-5">
            <div className="w-16 h-16 bg-gradient-to-tr from-sky-400 to-indigo-500 rounded-[1.5rem] flex items-center justify-center text-white text-3xl shadow-xl shadow-sky-100">
              <i className="fas fa-rocket"></i>
            </div>
            <div className="flex flex-col">
              <h1 className="text-3xl font-black text-slate-800 tracking-tighter uppercase">RETRO TYPER</h1>
              <div className="flex gap-2 mt-1">
                <button 
                  onClick={() => setAppMode('PRACTICE')}
                  className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${appMode === 'PRACTICE' ? 'bg-sky-500 text-white shadow-lg' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                >
                  Lesson
                </button>
                <button 
                  onClick={() => setAppMode('GAME')}
                  className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${appMode === 'GAME' ? 'bg-amber-500 text-white shadow-lg shadow-amber-200' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                >
                  Arcade
                </button>
              </div>
            </div>
          </div>

          <div className="flex gap-10 bg-slate-50 px-10 py-4 rounded-[2rem] border border-slate-100 shadow-inner">
            {appMode === 'PRACTICE' ? (
              <>
                <div className="text-center">
                  <div className="text-slate-400 text-[10px] uppercase font-black tracking-widest mb-1">Accuracy</div>
                  <div className="text-3xl font-black text-sky-500">{stats.accuracy}<span className="text-sm ml-1">%</span></div>
                </div>
                <div className="w-px bg-slate-200 self-stretch my-1"></div>
                <div className="text-center">
                  <div className="text-slate-400 text-[10px] uppercase font-black tracking-widest mb-1">Speed</div>
                  <div className="text-3xl font-black text-emerald-500">{stats.wpm}<span className="text-xs ml-1 font-bold">WPM</span></div>
                </div>
              </>
            ) : (
              <div className="text-center">
                <div className="text-slate-400 text-[10px] uppercase font-black tracking-widest mb-1">Score</div>
                <div className="text-4xl font-black text-amber-500 flex items-center gap-2">
                  <i className="fas fa-bolt text-sm"></i>
                  {gameScore}
                </div>
              </div>
            )}
          </div>
        </div>
        
        <WordFeedback feedback={lastFeedback} />
      </header>

      <main className="w-full space-y-12 flex-grow flex flex-col items-center">
        {loading ? (
          <div className="w-full flex flex-col items-center justify-center py-32 bg-white rounded-[4rem] shadow-sm border border-slate-100">
             <div className="relative w-24 h-24 mb-8">
                <div className="absolute inset-0 border-8 border-sky-50 rounded-full"></div>
                <div className="absolute inset-0 border-8 border-sky-500 rounded-full border-t-transparent animate-spin"></div>
             </div>
             <p className="text-slate-700 font-black text-xl uppercase tracking-widest animate-pulse">Loading Mission...</p>
          </div>
        ) : (
          <div className="w-full">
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
              <FallingGame 
                wordList={wordList}
                onScoreChange={handleScoreChange}
                onTargetKeyUpdate={setTargetChar}
              />
            )}
          </div>
        )}
      </main>

      <footer className="w-full mt-16 grid grid-cols-1 lg:grid-cols-3 gap-8 pb-16">
        <div className="lg:col-span-2 bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 flex flex-col sm:flex-row items-center gap-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-500 rounded-2xl flex items-center justify-center shadow-sm">
              <i className="fas fa-magic"></i>
            </div>
            <span className="text-slate-800 font-black text-sm uppercase tracking-widest">Category:</span>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {['Animals', 'Colors', 'Fruit', 'Space', 'Ocean'].map(cat => (
              <button
                key={cat}
                onClick={() => loadNewCategory(cat)}
                disabled={loading}
                className="px-8 py-3 bg-slate-50 hover:bg-sky-500 hover:text-white hover:shadow-2xl hover:shadow-sky-200 text-slate-700 rounded-2xl transition-all border border-slate-100 font-black text-sm uppercase tracking-wider disabled:opacity-50"
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-8 rounded-[3rem] border-2 border-amber-200/50 flex items-center gap-6 shadow-sm">
          <div className="w-14 h-14 bg-amber-400 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-amber-200">
            <i className="fas fa-gamepad"></i>
          </div>
          <p className="text-amber-900 text-[11px] font-black leading-snug uppercase tracking-tight">
            {appMode === 'PRACTICE' 
              ? "Lesson Mode: Follow the colors on the keyboard to learn which finger to use for each key!"
              : "Arcade Mode: The keyboard is your shield! Fire at letters before they hit your console!"}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;
