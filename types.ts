
export enum View {
  Home = 'home',
  Introduction = 'introduction',
  StudyTechniques = 'study-techniques',
  ImpulseControl = 'impulse-control',
  Records = 'records'
}

export interface StudyTechnique {
  id: string;
  title: string;
  description: string;
  lobe: string;
  color: string;
}

export interface GameState {
  score: number;
  misses: number;
  isActive: boolean;
  message: string;
  highScore: number;
}

export interface AppTheme {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  logoTextPrimary: string;
  logoTextSecondary: string;
  fontFamily: string;
}

export type GameType = 'basketball' | 'countdown' | 'kernel-logic' | 'tic-wha-toe' | 'neuro-sprint';

export interface GameRecord {
  id: string;
  gameType: GameType;
  timestamp: number;
  // Dynamic data based on game
  score?: number;      // Basketball, Countdown, NeuroSprint
  misses?: number;     // Basketball
  level?: number;      // Kernel Logic, NeuroSprint
  result?: 'win' | 'loss' | 'draw'; // Tic Wha Toe
  difficulty?: string; // Tic Wha Toe
  accuracy?: number;   // NeuroSprint
}
