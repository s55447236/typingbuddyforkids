
import React, { useEffect, useState } from 'react';
import { FeedbackItem } from '../types';

interface WordFeedbackProps {
  feedback: FeedbackItem | null;
}

const WordFeedback: React.FC<WordFeedbackProps> = ({ feedback }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (feedback) {
      setVisible(true);
      const timer = setTimeout(() => setVisible(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  if (!feedback || !visible) return <div className="h-12"></div>;

  const getGradeStyles = (grade: string) => {
    switch(grade) {
      case 'PERFECT': return 'bg-amber-400 text-white shadow-lg shadow-amber-200 ring-4 ring-amber-100 animate-bounce';
      case 'COOL': return 'bg-sky-400 text-white shadow-lg shadow-sky-200 animate-pulse';
      case 'GREAT': return 'bg-emerald-400 text-white shadow-lg shadow-emerald-200';
      case 'GOOD': return 'bg-slate-400 text-white';
      default: return 'bg-slate-100 text-slate-400';
    }
  };

  return (
    <div className="h-12 flex items-center justify-center">
      <div className={`px-8 py-2 rounded-full font-black text-xl uppercase tracking-widest transition-all duration-300 transform scale-110 ${getGradeStyles(feedback.grade)}`}>
        {feedback.text}
      </div>
    </div>
  );
};

export default WordFeedback;
