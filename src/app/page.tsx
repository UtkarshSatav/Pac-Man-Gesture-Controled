"use client";

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import type { User } from '@/types';

export default function LandingPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setUser(getCurrentUser());
    setTimeout(() => setLoaded(true), 100);
  }, []);

  // Animated Pac-Man icon
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 120;
    canvas.width = size;
    canvas.height = size;
    const cx = size / 2, cy = size / 2, r = size / 2 - 10;
    let angle = 0;
    let opening = true;
    let animId: number;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      ctx.fillStyle = '#F5C518';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle, 2 * Math.PI - angle, false);
      ctx.lineTo(cx, cy);
      ctx.fill();
      // Eye
      ctx.fillStyle = '#080808';
      ctx.beginPath();
      ctx.arc(cx + 10, cy - 16, 5, 0, Math.PI * 2);
      ctx.fill();
    };

    const animate = () => {
      if (opening) { angle += 0.06; if (angle >= 0.8) opening = false; }
      else { angle -= 0.06; if (angle <= 0.02) opening = true; }
      draw();
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, []);

  return (
    <div className="min-h-screen bg-[#080808] flex flex-col items-center justify-center relative overflow-hidden px-4">
      {/* Dot grid background */}
      <div className="absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: 'radial-gradient(circle, #F5C518 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }} />

      {/* Glow orb */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-[#F5C518]/5 blur-[150px] rounded-full pointer-events-none" />

      <div className={`flex flex-col items-center gap-6 relative z-10 transition-all duration-1000 ${loaded ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        {/* Pac-Man */}
        <canvas
          ref={canvasRef}
          className="drop-shadow-[0_0_40px_rgba(245,197,24,0.3)]"
        />

        {/* Title */}
        <div className="text-center">
          <h1 className="font-pixel text-3xl sm:text-4xl md:text-5xl text-[#F5C518] tracking-wider glow-yellow">
            PAC-MAN
          </h1>
          <p className="mt-3 text-[9px] sm:text-[10px] text-[#444] tracking-[4px] sm:tracking-[6px] uppercase">
            Classic & Gesture Control
          </p>
        </div>

        {/* Ghosts */}
        <div className="flex gap-5 mt-2">
          {[
            { color: '#FF2222', delay: '0s' },
            { color: '#FFB8FF', delay: '0.4s' },
            { color: '#FFB852', delay: '0.8s' },
            { color: '#00FFFF', delay: '1.2s' },
          ].map(({ color, delay }) => (
            <div key={color} className="relative animate-float" style={{ animationDelay: delay }}>
              <svg width="28" height="28" viewBox="0 0 28 28">
                <path
                  d="M14 2 C7 2 2 7 2 14 L2 24 L6 20 L10 24 L14 20 L18 24 L22 20 L26 24 L26 14 C26 7 21 2 14 2Z"
                  fill={color}
                />
                <circle cx="10" cy="12" r="3" fill="white" />
                <circle cx="18" cy="12" r="3" fill="white" />
                <circle cx="11" cy="12" r="1.5" fill="#00f" />
                <circle cx="19" cy="12" r="1.5" fill="#00f" />
              </svg>
            </div>
          ))}
        </div>

        {/* Auth / Play */}
        <div className="flex flex-col items-center gap-4 mt-4">
          {user ? (
            <>
              <p className="text-[10px] text-[#555] tracking-[2px] uppercase">
                Welcome back, <span className="text-[#F5C518]">{user.displayName}</span>
              </p>
              <Link
                href="/play"
                className="px-14 py-4 bg-[#F5C518] text-black font-pixel text-xs tracking-wider hover:bg-[#ffd000] transition-all hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(245,197,24,0.3)]"
              >
                PLAY
              </Link>
            </>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href="/auth/login"
                  className="px-10 py-3 bg-[#F5C518] text-black font-bold text-[10px] tracking-[2px] uppercase hover:bg-[#ffd000] transition-all hover:scale-105 active:scale-95 text-center"
                >
                  Log In
                </Link>
                <Link
                  href="/auth/signup"
                  className="px-10 py-3 bg-transparent border-2 border-[#F5C518] text-[#F5C518] font-bold text-[10px] tracking-[2px] uppercase hover:bg-[#F5C518]/10 transition-all hover:scale-105 active:scale-95 text-center"
                >
                  Create Account
                </Link>
              </div>
              <p className="text-[8px] text-[#333] tracking-[2px] uppercase mt-1">
                Free to play. No email required.
              </p>
            </>
          )}
        </div>
      </div>

      {/* Bottom text */}
      <div className="absolute bottom-6 text-[7px] text-[#222] tracking-[3px] uppercase">
        A retro arcade experience
      </div>
    </div>
  );
}
