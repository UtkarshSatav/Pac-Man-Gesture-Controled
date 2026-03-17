"use client";

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Gamepad2, Hand, Trophy, Zap } from 'lucide-react';
import Navbar from '@/components/Navbar';

export default function PlaySelectionPage() {
  return (
    <div className="min-h-screen bg-[#080808] font-mono text-white flex flex-col selection:bg-[#FF2D78]/30">
      <Navbar />
      
      {/* Background Decorative Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-1/4 -left-20 w-80 h-80 bg-[#FF2D78]/5 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-[#00E5FF]/5 blur-[120px] rounded-full"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03]"></div>
      </div>

      <main className="flex-1 pt-32 pb-20 px-6 relative z-10 max-w-7xl mx-auto w-full">
        <div className="flex flex-col items-center mb-16">
          <Link 
            href="/" 
            className="group self-start mb-8 flex items-center gap-2 text-[#555] hover:text-white transition-all uppercase tracking-[3px] text-[10px]"
          >
            <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" /> 
            Exit to Dashboard
          </Link>
          
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic leading-none mb-4">
              Select <span className="text-[#F5C518]">Game</span> Mode
            </h1>
            <div className="flex items-center gap-4 justify-center">
              <div className="h-px w-12 bg-[#222]"></div>
              <p className="text-[#555] text-xs uppercase tracking-[4px]">Choose your playstyle</p>
              <div className="h-px w-12 bg-[#222]"></div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 md:gap-12 lg:px-20">
          {/* Classic Mode Card */}
          <Link href="/pacman" className="group relative">
            <div className="absolute inset-0 bg-[#F5C518]/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative bg-[#111] border-2 border-[#222] group-hover:border-[#F5C518] p-8 md:p-12 rounded-2xl overflow-hidden transition-all duration-300 group-hover:-translate-y-2 flex flex-col items-center text-center h-full">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-[#1a1a1a] border border-[#222] group-hover:border-[#F5C518]/30 flex items-center justify-center mb-8 rotate-3 group-hover:rotate-0 transition-transform duration-500">
                <Gamepad2 size={40} className="text-[#F5C518]" />
              </div>
              
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight uppercase mb-4">Classic Mode</h2>
              <p className="text-[#666] text-sm md:text-base mb-8 leading-relaxed max-w-[280px]">
                The original arcade experience. Use your keyboard to navigate the maze and outsmart the ghosts.
              </p>
              
              <div className="flex flex-wrap gap-2 justify-center mb-8">
                <span className="px-3 py-1 bg-black/40 border border-[#222] rounded-full text-[10px] text-[#444] uppercase tracking-widest font-bold">Keyboard</span>
                <span className="px-3 py-1 bg-black/40 border border-[#222] rounded-full text-[10px] text-[#444] uppercase tracking-widest font-bold">Arcade</span>
                <span className="px-3 py-1 bg-black/40 border border-[#222] rounded-full text-[10px] text-[#444] uppercase tracking-widest font-bold">Tactical</span>
              </div>

              <div className="mt-auto w-full py-4 bg-[#F5C518] text-black font-black uppercase text-xs tracking-[2px] rounded-xl transform transition-all duration-300 group-hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(245,197,24,0)] group-hover:shadow-[0_0_30px_rgba(245,197,24,0.3)]">
                Launch Classic
              </div>
            </div>
          </Link>

          {/* Gesture Mode Card */}
          <Link href="/pacman-gesture" className="group relative">
            <div className="absolute inset-0 bg-[#FF2D78]/20 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative bg-[#111] border-2 border-[#222] group-hover:border-[#FF2D78] p-8 md:p-12 rounded-2xl overflow-hidden transition-all duration-300 group-hover:-translate-y-2 flex flex-col items-center text-center h-full">
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-[#1a1a1a] border border-[#222] group-hover:border-[#FF2D78]/30 flex items-center justify-center mb-8 -rotate-3 group-hover:rotate-0 transition-transform duration-500">
                <Hand size={40} className="text-[#FF2D78]" />
              </div>
              
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight uppercase mb-4">Gesture Mode</h2>
              <p className="text-[#666] text-sm md:text-base mb-8 leading-relaxed max-w-[280px]">
                Control Pac-Man with the flick of a finger. Uses advanced hand tracking for a futuristic experience.
              </p>
              
              <div className="flex flex-wrap gap-2 justify-center mb-8">
                <span className="px-3 py-1 bg-black/40 border border-[#222] rounded-full text-[10px] text-[#444] uppercase tracking-widest font-bold">Camera Req</span>
                <span className="px-3 py-1 bg-black/40 border border-[#222] rounded-full text-[10px] text-[#444] uppercase tracking-widest font-bold">AI Motion</span>
                <span className="px-3 py-1 bg-black/40 border border-[#222] rounded-full text-[10px] text-[#444] uppercase tracking-widest font-bold">Futuristic</span>
              </div>

              <div className="mt-auto w-full py-4 bg-[#FF2D78] text-white font-black uppercase text-xs tracking-[2px] rounded-xl transform transition-all duration-300 group-hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,45,120,0)] group-hover:shadow-[0_0_30px_rgba(255,45,120,0.3)]">
                Launch Gesture
              </div>
            </div>
          </Link>
        </div>

        {/* Bottom Banner */}
        <div className="mt-20 p-8 rounded-3xl bg-[#111] border-2 border-[#222] flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-[#F5C518]/5 blur-[100px] rounded-full -translate-y-1/2 translate-x-1/2"></div>
          <div className="flex items-center gap-6 relative z-10">
            <div className="w-14 h-14 rounded-full bg-[#1a1a1a] border border-[#222] flex items-center justify-center">
              <Trophy size={28} className="text-[#F5C518]" />
            </div>
            <div>
              <h3 className="text-lg md:text-xl font-bold uppercase">Tournament Active</h3>
              <p className="text-[#555] text-[10px] md:text-xs tracking-[1.5px] uppercase">Top scorers in either mode are eligible for prizes</p>
            </div>
          </div>
          <div className="flex items-center gap-2 relative z-10">
            <Zap size={16} className="text-[#FF2D78] animate-pulse" />
            <span className="text-[10px] text-[#555] uppercase tracking-widest">Competition ends in 3 days</span>
          </div>
        </div>
      </main>
    </div>
  );
}
