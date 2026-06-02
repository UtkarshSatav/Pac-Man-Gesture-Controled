import { GameScore, GameMode, PlayerStats } from '@/types';

const SCORES_KEY = 'pacman_scores';

function getScores(): GameScore[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(SCORES_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

function saveScores(scores: GameScore[]) {
  localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
}

export function addScore(score: Omit<GameScore, 'id' | 'timestamp'>): void {
  if (score.score <= 0) return;
  const scores = getScores();
  scores.push({
    ...score,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
  });
  saveScores(scores);
}

export function getLeaderboard(mode?: GameMode, limit = 20): GameScore[] {
  let scores = getScores();
  if (mode) scores = scores.filter(s => s.mode === mode);
  scores.sort((a, b) => b.score - a.score);

  const seen = new Set<string>();
  const unique: GameScore[] = [];
  for (const s of scores) {
    if (!seen.has(s.userId)) {
      seen.add(s.userId);
      unique.push(s);
    }
  }
  return unique.slice(0, limit);
}

export function getUserScores(userId: string, limit = 10): GameScore[] {
  return getScores()
    .filter(s => s.userId === userId)
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, limit);
}

export function getUserStats(userId: string): PlayerStats {
  const scores = getScores().filter(s => s.userId === userId);
  const classic = scores.filter(s => s.mode === 'classic');
  const gesture = scores.filter(s => s.mode === 'gesture');

  return {
    totalGames: scores.length,
    classicGames: classic.length,
    gestureGames: gesture.length,
    highScore: scores.reduce((max, s) => Math.max(max, s.score), 0),
    classicHighScore: classic.reduce((max, s) => Math.max(max, s.score), 0),
    gestureHighScore: gesture.reduce((max, s) => Math.max(max, s.score), 0),
    highestLevel: scores.reduce((max, s) => Math.max(max, s.level), 0),
  };
}
