"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Trophy, Gamepad2 } from 'lucide-react';
import { getCurrentUser, logout } from '@/lib/auth';
import type { User } from '@/types';

export default function GameNavbar() {
  const [user, setUser] = useState<User | null>(null);
  const router = useRouter();

  useEffect(() => {
    setUser(getCurrentUser());
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0a]/95 backdrop-blur-md border-b-2 border-[#1a1a1a]">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link href="/play" className="flex items-center gap-3 group">
          <div className="w-6 h-6 bg-[#F5C518] rounded-full group-hover:shadow-[0_0_12px_rgba(245,197,24,0.5)] transition-shadow" />
          <span className="font-pixel text-[10px] sm:text-xs text-[#F5C518] tracking-wider">PAC-MAN</span>
        </Link>

        <div className="flex items-center gap-4 sm:gap-6">
          <Link href="/play" className="flex items-center gap-2 text-[10px] sm:text-xs text-[#888] hover:text-white transition-colors tracking-widest uppercase">
            <Gamepad2 size={15} /> <span className="hidden sm:inline">Play</span>
          </Link>
          <Link href="/leaderboard" className="flex items-center gap-2 text-[10px] sm:text-xs text-[#888] hover:text-white transition-colors tracking-widest uppercase">
            <Trophy size={15} /> <span className="hidden sm:inline">Scores</span>
          </Link>

          {user && (
            <div className="flex items-center gap-3 ml-2 pl-4 border-l-2 border-[#2a2a2a]">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[9px] font-bold text-black"
                  style={{ background: user.avatarColor }}
                >
                  {user.displayName[0].toUpperCase()}
                </div>
                <span className="text-xs text-[#aaa] tracking-wider hidden sm:block max-w-[120px] truncate">
                  {user.displayName}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="text-[#555] hover:text-[#FF2D78] transition-colors"
                title="Logout"
              >
                <LogOut size={15} />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
