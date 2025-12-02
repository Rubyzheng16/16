export enum GameStage {
  START = 'START',
  BAKE = 'BAKE',
  MIX = 'MIX',
  FROST = 'FROST',
  DECORATE = 'DECORATE',
  FINISH = 'FINISH'
}

export interface Decoration {
  id: number;
  emoji: string;
  x: number;
  y: number;
  scale: number;
}

export interface Ingredient {
  id: string;
  type: 'milk' | 'fruit' | 'tool';
  label: string;
  color: string; // The resulting cream color
  emoji?: string;
}

export const FRUITS: Ingredient[] = [
  { id: 'strawberry', type: 'fruit', label: 'いちご', color: '#ffb7b2', emoji: '🍓' },
  { id: 'blueberry', type: 'fruit', label: 'ブルーベリー', color: '#c4b5fd', emoji: '🫐' },
  { id: 'matcha', type: 'fruit', label: '抹茶', color: '#bbf7d0', emoji: '🍃' },
  { id: 'lemon', type: 'fruit', label: 'レモン', color: '#fef08a', emoji: '🍋' },
];

export const DECORATIONS_LIST = [
  '🍓', '🫐', '🍒', '🥝', '🍑', 
  '🍫', '🍪', '🥨', '🍬', '🍭',
  '🌸', '🌼', '🐻', '🐰', '⭐',
  '🕯️', '🎂', '🎉', '🥨', '🥜'
];
