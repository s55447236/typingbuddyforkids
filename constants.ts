
import { Finger } from './types';

export const KEYBOARD_LAYOUT = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.']
];

/**
 * Horizontal position (0-100%) for each key.
 * These values are calculated to match the staggered 'margin-left' 
 * and centered layout of the VirtualKeyboard component.
 */
export const KEY_X_MAP: Record<string, number> = {
  // Row 1 (No offset)
  'Q': 14, 'W': 22, 'E': 30, 'R': 38, 'T': 46, 'Y': 54, 'U': 62, 'I': 70, 'O': 78, 'P': 86,
  // Row 2 (Staggered by ~4%)
  'A': 18, 'S': 26, 'D': 34, 'F': 42, 'G': 50, 'H': 58, 'J': 66, 'K': 74, 'L': 82,
  // Row 3 (Staggered by ~8%)
  'Z': 22, 'X': 30, 'C': 38, 'V': 46, 'B': 54, 'N': 62, 'M': 70, ',': 78, '.': 86,
  // Space is centered
  ' ': 50
};

export const FINGER_MAP: Record<string, Finger> = {
  'Q': Finger.LeftPinky, 'A': Finger.LeftPinky, 'Z': Finger.LeftPinky, '1': Finger.LeftPinky,
  'W': Finger.LeftRing, 'S': Finger.LeftRing, 'X': Finger.LeftRing, '2': Finger.LeftRing,
  'E': Finger.LeftMiddle, 'D': Finger.LeftMiddle, 'C': Finger.LeftMiddle, '3': Finger.LeftMiddle,
  'R': Finger.LeftIndex, 'F': Finger.LeftIndex, 'V': Finger.LeftIndex, '4': Finger.LeftIndex,
  'T': Finger.LeftIndex, 'G': Finger.LeftIndex, 'B': Finger.LeftIndex, '5': Finger.LeftIndex,
  ' ': Finger.Thumb,
  'Y': Finger.RightIndex, 'H': Finger.RightIndex, 'N': Finger.RightIndex, '6': Finger.RightIndex,
  'U': Finger.RightIndex, 'J': Finger.RightIndex, 'M': Finger.RightIndex, '7': Finger.RightIndex,
  'I': Finger.RightMiddle, 'K': Finger.RightMiddle, ',': Finger.RightMiddle, '8': Finger.RightMiddle,
  'O': Finger.RightRing, 'L': Finger.RightRing, '.': Finger.RightRing, '9': Finger.RightRing,
  'P': Finger.RightPinky, ';': Finger.RightPinky, '/': Finger.RightPinky, '0': Finger.RightPinky,
  'Enter': Finger.RightPinky
};

export const FINGER_COLORS: Record<Finger, string> = {
  [Finger.LeftPinky]: 'bg-rose-400',
  [Finger.LeftRing]: 'bg-orange-400',
  [Finger.LeftMiddle]: 'bg-amber-400',
  [Finger.LeftIndex]: 'bg-green-400',
  [Finger.Thumb]: 'bg-blue-400',
  [Finger.RightIndex]: 'bg-teal-400',
  [Finger.RightMiddle]: 'bg-indigo-400',
  [Finger.RightRing]: 'bg-purple-400',
  [Finger.RightPinky]: 'bg-pink-400'
};

export const DEFAULT_WORDS = [
  { text: "Apple", category: "Fruit" },
  { text: "Blue", category: "Color" },
  { text: "Cat", category: "Animal" },
  { text: "Dog", category: "Animal" },
  { text: "Egg", category: "Food" },
  { text: "Fish", category: "Animal" },
  { text: "Green", category: "Color" },
  { text: "Home", category: "Place" },
  { text: "Ice", category: "Nature" },
  { text: "Jump", category: "Action" }
];
