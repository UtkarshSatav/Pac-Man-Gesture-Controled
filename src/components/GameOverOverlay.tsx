"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { addScore, getUserStats } from '@/lib/scores';
import type { GameMode } from '@/types';

interface Props {
  score: number;
  level: number;
  mode: GameMode;
  onRestart: () => void;
  visible: boolean;
}

export default function GameOverOverlay({ score, level, mode, onRestart, visible }: Props) {
  const [saved, setSaved] = useState(false);
  const [isNewBest, setIsNewBest] = useState(false);

  useEffect(() => {
    if (!visible || saved) return;
    const user = getCurrentUser();
    if (!user) return;

    const stats = getUserStats(user.id);
    const prevBest = mode === 'classic' ? stats.classicHighScore : stats.gestureHighScore;
    setIsNewBest(score > prevBest && score > 0);

    if (score > 0) {
      addScore({
        userId: user.id,
        username: user.username,
        displayName: user.displayName,
        score,
        level,
        mode,
      });
      setSaved(true);
    }
  }, [visible, score, level, mode, saved]);

  useEffect(() => {
    if (!visible) { setSaved(false); setIsNewBest(false); }
  }, [visible]);

  if (!visible) return null;

  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/90 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-6 p-10 animate-slide-in">
        <h2 className="font-pixel text-2xl sm:text-3xl text-[#FF2D78] tracking-wider glow-magenta">GAME OVER</h2>

        {isNewBest && (
          <div className="font-pixel text-[10px] text-[#F5C518] animate-pulse-glow px-5 py-2.5 border-2 border-[#F5C518]/40 rounded-lg bg-[#F5C518]/10">
            NEW HIGH SCORE
          </div>
        )}

        <div className="flex gap-12 text-center">
          <div>
            <div className="text-xs text-[#888] tracking-[3px] uppercase mb-2">Score</div>
            <div className="text-3xl sm:text-4xl font-bold text-[#F5C518]">{score.toLocaleString()}</div>
          </div>
          <div>
            <div className="text-xs text-[#888] tracking-[3px] uppercase mb-2">Level</div>
            <div className="text-3xl sm:text-4xl font-bold text-[#00E5FF]">{level}</div>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full max-w-[260px] mt-3">
          <button
            onClick={() => { setSaved(false); onRestart(); }}
            className="w-full py-3.5 bg-[#F5C518] text-black font-bold text-xs tracking-[2px] uppercase rounded-lg hover:bg-[#ffd000] transition-colors active:scale-95"
          >
            Play Again
          </button>
          <Link
            href="/play"
            className="w-full py-3 bg-[#1a1a1a] border-2 border-[#333] text-white font-bold text-xs tracking-[2px] uppercase text-center rounded-lg hover:border-[#555] transition-colors"
          >
            Back to Menu
          </Link>
          <Link
            href="/leaderboard"
            className="w-full py-2.5 text-[#666] text-xs tracking-[2px] uppercase text-center hover:text-white transition-colors"
          >
            View Leaderboard
          </Link>
        </div>
      </div>
    </div>
  );
}
