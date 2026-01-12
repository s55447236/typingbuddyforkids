
export enum Finger {
  LeftPinky = 'Left Pinky',
  LeftRing = 'Left Ring',
  LeftMiddle = 'Left Middle',
  LeftIndex = 'Left Index',
  Thumb = 'Thumb',
  RightIndex = 'Right Index',
  RightMiddle = 'Right Middle',
  RightRing = 'Right Ring',
  RightPinky = 'Right Pinky'
}

export interface WordData {
  text: string;
  category: string;
}

export interface TypingStats {
  accuracy: number;
  wpm: number;
  correctChars: number;
  totalChars: number;
  startTime: number | null;
}

export type FeedbackGrade = 'PERFECT' | 'COOL' | 'GREAT' | 'GOOD';

export interface FeedbackItem {
  id: number;
  text: string;
  grade: FeedbackGrade;
  timestamp: number;
}

export interface GameLetter {
  id: string;
  char: string;
  x: number;
  y: number;
  speed: number;
  status: 'falling' | 'shattering';
}

export interface Projectile {
  id: string;
  x: number;
  y: number;
  targetId: string;
  char: string;
}

export type AppMode = 'PRACTICE' | 'GAME';
