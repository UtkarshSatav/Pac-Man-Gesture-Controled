export interface User {
  id: string;
  username: string;
  displayName: string;
  avatarColor: string;
  createdAt: number;
}

export interface StoredUser extends User {
  passwordHash: string;
}

export interface GameScore {
  id: string;
  userId: string;
  username: string;
  displayName: string;
  score: number;
  level: number;
  mode: GameMode;
  timestamp: number;
}

export type GameMode = 'classic' | 'gesture';

export interface PlayerStats {
  totalGames: number;
  classicGames: number;
  gestureGames: number;
  highScore: number;
  classicHighScore: number;
  gestureHighScore: number;
  highestLevel: number;
}
