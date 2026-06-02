"use client";

import Link from 'next/link';
import { Gamepad2, Hand, Trophy, Zap } from 'lucide-react';
import { useAuth } from '@/lib/useAuth';
import { getUserStats, getLeaderboard } from '@/lib/scores';
import GameNavbar from '@/components/GameNavbar';
import { useEffect, useState } from 'react';
import type { PlayerStats, GameScore } from '@/types';

export default function PlayPage() {
  const { user, loading } = useAuth();
  const [stats, setStats] = useState<PlayerStats | null>(null);
  const [topScores, setTopScores] = useState<GameScore[]>([]);

  useEffect(() => {
    if (user) {
      setStats(getUserStats(user.id));
      setTopScores(getLeaderboard(undefined, 3));
    }
  }, [user]);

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

      <main className="flex-1 pt-24 pb-20 px-6 max-w-5xl mx-auto w-full">
        {/* Player Card */}
        <div className="bg-[#141414] border-2 border-[#2a2a2a] rounded-2xl p-6 sm:p-8 mb-10 animate-slide-in">
          <div className="flex items-center gap-5 mb-5">
            <div
              className="w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold text-black flex-shrink-0 shadow-lg"
              style={{ background: user.avatarColor }}
            >
              {user.displayName[0].toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{user.displayName}</h2>
              <p className="text-xs text-[#666] tracking-wider mt-0.5">@{user.username}</p>
            </div>
          </div>

          {stats && stats.totalGames > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <StatBox label="Games Played" value={stats.totalGames.toString()} />
              <StatBox label="High Score" value={stats.highScore.toLocaleString()} color="#F5C518" />
              <StatBox label="Best Level" value={stats.highestLevel.toString()} color="#00E5FF" />
              <StatBox label="Classic Best" value={stats.classicHighScore.toLocaleString()} />
            </div>
          ) : (
            <div className="bg-[#0e0e0e] border border-[#2a2a2a] rounded-xl p-4 text-center">
              <p className="text-sm text-[#666] tracking-wider">No games played yet</p>
              <p className="text-xs text-[#444] tracking-wider mt-1">Choose a mode below to start!</p>
            </div>
          )}
        </div>

        {/* Mode Selection */}
        <h3 className="font-pixel text-xs sm:text-sm text-[#888] tracking-[4px] uppercase mb-8 text-center">
          Select Game Mode
        </h3>

        <div className="grid sm:grid-cols-2 gap-6 sm:gap-8 mb-12">
          {/* Classic */}
          <Link href="/play/classic" className="group">
            <div className="bg-[#141414] border-2 border-[#2a2a2a] group-hover:border-[#F5C518] rounded-2xl p-8 sm:p-10 transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-[0_0_40px_rgba(245,197,24,0.15)] flex flex-col items-center text-center h-full">
              <div className="w-20 h-20 rounded-2xl bg-[#1a1a1a] border-2 border-[#333] group-hover:border-[#F5C518]/40 flex items-center justify-center mb-6 transition-all">
                <Gamepad2 size={36} className="text-[#F5C518]" />
              </div>
              <h4 className="text-xl font-bold tracking-tight uppercase mb-3">Classic Mode</h4>
              <p className="text-[#888] text-sm mb-6 leading-relaxed max-w-[280px]">
                Keyboard & touch controls. Full 21×21 maze with 4 ghost AIs. The original arcade experience.
              </p>
              <div className="flex flex-wrap gap-2 justify-center mb-8">
                <Tag>Keyboard</Tag>
                <Tag>Touch</Tag>
                <Tag>4 Ghosts</Tag>
              </div>
              <div className="mt-auto w-full py-3.5 bg-[#F5C518] text-black font-bold text-xs tracking-[2px] uppercase rounded-xl group-hover:shadow-[0_0_25px_rgba(245,197,24,0.4)] transition-all text-center">
                Play Classic
              </div>
            </div>
          </Link>

          {/* Gesture */}
          <Link href="/play/gesture" className="group">
            <div className="bg-[#141414] border-2 border-[#2a2a2a] group-hover:border-[#FF2D78] rounded-2xl p-8 sm:p-10 transition-all duration-300 group-hover:-translate-y-2 group-hover:shadow-[0_0_40px_rgba(255,45,120,0.15)] flex flex-col items-center text-center h-full">
              <div className="w-20 h-20 rounded-2xl bg-[#1a1a1a] border-2 border-[#333] group-hover:border-[#FF2D78]/40 flex items-center justify-center mb-6 transition-all">
                <Hand size={36} className="text-[#FF2D78]" />
              </div>
              <h4 className="text-xl font-bold tracking-tight uppercase mb-3">Gesture Mode</h4>
              <p className="text-[#888] text-sm mb-6 leading-relaxed max-w-[280px]">
                Control with your hand. Point your index finger to steer Pac-Man. Camera required.
              </p>
              <div className="flex flex-wrap gap-2 justify-center mb-8">
                <Tag>Camera</Tag>
                <Tag>AI Tracking</Tag>
                <Tag>2 Ghosts</Tag>
              </div>
              <div className="mt-auto w-full py-3.5 bg-[#FF2D78] text-white font-bold text-xs tracking-[2px] uppercase rounded-xl group-hover:shadow-[0_0_25px_rgba(255,45,120,0.4)] transition-all text-center">
                Play Gesture
              </div>
            </div>
          </Link>
        </div>

        {/* Mini Leaderboard */}
        {topScores.length > 0 && (
          <div className="bg-[#141414] border-2 border-[#2a2a2a] rounded-2xl p-6 mb-6">
            <div className="flex items-center justify-between mb-5">
              <h4 className="text-xs text-[#888] tracking-[2px] uppercase flex items-center gap-2">
                <Trophy size={14} className="text-[#F5C518]" /> Top Players
              </h4>
              <Link href="/leaderboard" className="text-xs text-[#666] hover:text-[#F5C518] tracking-wider uppercase transition-colors">
                View All →
              </Link>
            </div>
            <div className="space-y-3">
              {topScores.map((s, i) => (
                <div key={s.id} className="flex items-center gap-4 py-2 px-3 bg-[#0e0e0e] rounded-lg text-sm">
                  <span className={`w-6 text-center font-bold ${i === 0 ? 'text-[#F5C518]' : i === 1 ? 'text-[#aaa]' : 'text-[#cd7f32]'}`}>
                    {i + 1}
                  </span>
                  <span className="flex-1 text-[#ccc] tracking-wider truncate uppercase">{s.displayName}</span>
                  <span className="text-[#00E5FF] text-sm font-bold tracking-wider">{s.score.toLocaleString()}</span>
                  <span className="text-[10px] text-[#666] tracking-wider uppercase w-14 text-right">{s.mode}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Info Banner */}
        <div className="p-5 bg-[#111] border border-[#2a2a2a] rounded-xl flex flex-col sm:flex-row items-center gap-4">
          <Zap size={18} className="text-[#F5C518] flex-shrink-0" />
          <p className="text-xs text-[#666] tracking-wider text-center sm:text-left">
            Your scores are saved locally. Play both modes and climb the leaderboard!
          </p>
        </div>
      </main>
    </div>
  );
}

function StatBox({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="bg-[#0e0e0e] border border-[#2a2a2a] rounded-xl p-4 text-center">
      <div className="text-[10px] text-[#666] tracking-[2px] uppercase mb-1.5">{label}</div>
      <div className="text-lg font-bold" style={{ color: color || '#fff' }}>{value}</div>
    </div>
  );
}

function Tag({ children }: { children: string }) {
  return (
    <span className="px-3 py-1.5 bg-[#1a1a1a] border border-[#333] rounded-full text-[10px] text-[#888] tracking-[2px] uppercase">
      {children}
    </span>
  );
}
