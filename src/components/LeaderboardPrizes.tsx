"use client";

import React from 'react';

const LeaderboardPrizes = () => {
  const leaders = [
    { rank: 1, name: 'TEAM_NEXUS', score: '9,840', color: '#F5C518' },
    { rank: 2, name: 'BYTEWOLVES', score: '8,210', color: '#aaa' },
    { rank: 3, name: 'SUDO_GANG', score: '7,650', color: '#cd7f32' },
    { rank: 4, name: 'CTRL_ALT_WIN', score: '6,990', color: '#444' },
    { rank: 5, name: 'RECURSION_X', score: '6,120', color: '#444' },
  ];

  return (
    <div className="mt-12 w-full max-w-5xl mx-auto px-4 pb-20">
      <div className="text-center mb-10">
        <h2 className="text-3xl md:text-5xl font-bold text-white mb-4 tracking-tighter uppercase italic">
          Win the <span className="text-[#FF2D78]">Goodies</span>
        </h2>
        <div className="h-1 w-32 bg-[#F5C518] mx-auto"></div>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Leaderboard */}
        <div className="bg-[#111] border-2 border-[#222] p-6 rounded-xl shadow-xl">
          <h3 className="text-[#555] text-xs font-bold tracking-[3px] uppercase mb-6 flex items-center gap-2">
            Dynamic Leaderboard
            <span className="flex-1 h-px bg-[#222]"></span>
          </h3>
          <div className="space-y-4">
            {leaders.map((leader) => (
              <div 
                key={leader.rank} 
                className={`flex items-center gap-4 p-3 rounded-lg border ${leader.rank <= 3 ? 'border-[#222] bg-[#1a1a1a]' : 'border-transparent opacity-60'}`}
              >
                <span className="text-lg font-bold w-6 text-center" style={{ color: leader.color }}>
                  {leader.rank}
                </span>
                <span className="text-[#888] flex-1 font-mono tracking-wider">{leader.name}</span>
                <span className="text-[#00E5FF] font-bold font-mono">{leader.score}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <p className="text-[10px] text-[#444] uppercase tracking-widest">Scores update in real-time</p>
          </div>
        </div>

        {/* Prizes */}
        <div className="bg-[#111] border-2 border-[#222] p-6 rounded-xl shadow-xl flex flex-col">
          <h3 className="text-[#555] text-xs font-bold tracking-[3px] uppercase mb-6 flex items-center gap-2">
            Exclusive Prizes
            <span className="flex-1 h-px bg-[#222]"></span>
          </h3>
          <div className="flex-1 space-y-6">
            <div className="flex items-center gap-6 p-4 rounded-lg bg-gradient-to-r from-[#1a1a1a] to-transparent border border-[#222]">
              <div className="w-12 h-12 rounded-full bg-[#F5C518] flex items-center justify-center text-[#5a3d00] text-xl font-black">1</div>
              <div>
                <div className="text-xs text-[#555] uppercase tracking-wider mb-1">Grand Prize</div>
                <div className="text-[#F5C518] text-lg font-bold tracking-wider">LIMITED EDITION MERCH BOX</div>
              </div>
            </div>
            <div className="flex items-center gap-6 p-4 rounded-lg bg-gradient-to-r from-[#1a1a1a] to-transparent border border-[#222]">
              <div className="w-12 h-12 rounded-full bg-[#aaa] flex items-center justify-center text-[#222] text-xl font-black">2</div>
              <div>
                <div className="text-xs text-[#555] uppercase tracking-wider mb-1">Runner Up</div>
                <div className="text-[#aaa] text-lg font-bold tracking-wider">PREMIUM SUMMER KIT</div>
              </div>
            </div>
            <div className="flex items-center gap-6 p-4 rounded-lg bg-gradient-to-r from-[#1a1a1a] to-transparent border border-[#222]">
              <div className="w-12 h-12 rounded-full bg-[#cd7f32] flex items-center justify-center text-[#2a1200] text-xl font-black">3</div>
              <div>
                <div className="text-xs text-[#555] uppercase tracking-wider mb-1">Third Place</div>
                <div className="text-[#cd7f32] text-lg font-bold tracking-wider">SUMMERHACKS GOODIES BAG</div>
              </div>
            </div>
          </div>
          <p className="mt-6 text-[10px] text-[#444] text-center uppercase tracking-widest leading-relaxed">
            Prizes will be awarded to the top 3<br />on the final day of the hackathon.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LeaderboardPrizes;
