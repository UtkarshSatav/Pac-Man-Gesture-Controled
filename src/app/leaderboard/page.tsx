"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trophy, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/useAuth';
import { getLeaderboard } from '@/lib/scores';
import GameNavbar from '@/components/GameNavbar';
import type { GameScore, GameMode } from '@/types';

type Tab = 'all' | 'classic' | 'gesture';

export default function LeaderboardPage() {
  const { user, loading } = useAuth();
  const [tab, setTab] = useState<Tab>('all');
  const [scores, setScores] = useState<GameScore[]>([]);

  useEffect(() => {
    const mode: GameMode | undefined = tab === 'all' ? undefined : tab;
    setScores(getLeaderboard(mode, 20));
  }, [tab]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-[#080808] flex items-center justify-center">
        <div className="w-6 h-6 bg-[#F5C518] rounded-full animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] flex flex-col">
      <GameNavbar />

      <main className="flex-1 pt-24 pb-20 px-6 max-w-3xl mx-auto w-full">
        <Link
          href="/play"
          className="inline-flex items-center gap-2 text-xs text-[#666] hover:text-white tracking-[2px] uppercase transition-colors mb-8"
        >
          <ArrowLeft size={14} /> Back to Play
        </Link>

        <div className="text-center mb-10">
          <Trophy size={32} className="text-[#F5C518] mx-auto mb-4" />
          <h1 className="font-pixel text-xl sm:text-2xl text-[#F5C518] tracking-wider glow-yellow">LEADERBOARD</h1>
          <p className="text-xs text-[#666] tracking-[2px] uppercase mt-3">Top Players</p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center gap-2 mb-8">
          {(['all', 'classic', 'gesture'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-6 py-2.5 text-[10px] tracking-[2px] uppercase font-bold transition-all rounded-lg ${
                tab === t
                  ? 'bg-[#F5C518] text-black'
                  : 'bg-[#141414] border-2 border-[#2a2a2a] text-[#888] hover:text-white hover:border-[#444]'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Table */}
        {scores.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[#555] text-base tracking-wider">No scores yet</p>
            <p className="text-[#444] text-xs tracking-wider mt-2">Be the first to play!</p>
          </div>
        ) : (
          <div className="bg-[#141414] border-2 border-[#2a2a2a] rounded-2xl overflow-hidden">
            {/* Header */}
            <div className="grid grid-cols-[40px_1fr_80px_50px_60px] sm:grid-cols-[50px_1fr_100px_60px_80px] gap-2 px-5 py-4 border-b-2 border-[#2a2a2a] text-[10px] text-[#666] tracking-[2px] uppercase">
              <span>Rank</span>
              <span>Player</span>
              <span className="text-right">Score</span>
              <span className="text-right">Lvl</span>
              <span className="text-right">Mode</span>
            </div>

            {/* Rows */}
            {scores.map((s, i) => {
              const isMe = s.userId === user.id;
              const rankColor = i === 0 ? '#F5C518' : i === 1 ? '#aaa' : i === 2 ? '#cd7f32' : '#555';

              return (
                <div
                  key={s.id}
                  className={`grid grid-cols-[40px_1fr_80px_50px_60px] sm:grid-cols-[50px_1fr_100px_60px_80px] gap-2 px-5 py-4 border-b border-[#1e1e1e] text-sm transition-colors ${
                    isMe ? 'bg-[#F5C518]/10' : 'hover:bg-[#1a1a1a]'
                  }`}
                >
                  <span className="font-bold" style={{ color: rankColor }}>{i + 1}</span>
                  <span className={`truncate tracking-wider ${isMe ? 'text-[#F5C518]' : 'text-[#ccc]'}`}>
                    {s.displayName}
                    {isMe && <span className="text-[10px] text-[#F5C518]/50 ml-2">(you)</span>}
                  </span>
                  <span className="text-right text-[#00E5FF] font-bold tracking-wider">{s.score.toLocaleString()}</span>
                  <span className="text-right text-[#888]">{s.level}</span>
                  <span className="text-right text-[10px] text-[#666] tracking-wider uppercase">{s.mode}</span>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
