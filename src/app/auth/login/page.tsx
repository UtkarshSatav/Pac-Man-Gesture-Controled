"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { login, getCurrentUser } from '@/lib/auth';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (getCurrentUser()) router.replace('/play');
  }, [router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('All fields are required');
      return;
    }

    setLoading(true);
    const result = login(username.trim(), password);
    setLoading(false);

    if (result.error) {
      setError(result.error);
      return;
    }

    router.push('/play');
  };

  return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center relative overflow-hidden px-4">
      {/* Background */}
      <div className="absolute inset-0 opacity-[0.02]" style={{
        backgroundImage: 'radial-gradient(circle, #F5C518 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-[#F5C518]/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-sm relative z-10 animate-slide-in">
        {/* Header */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-6">
            <div className="w-10 h-10 bg-[#F5C518] rounded-full mx-auto shadow-[0_0_20px_rgba(245,197,24,0.3)]" />
          </Link>
          <h1 className="font-pixel text-lg text-[#F5C518] tracking-wider glow-yellow">LOG IN</h1>
          <p className="text-[10px] text-[#444] tracking-[2px] uppercase mt-2">Enter your credentials</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div className="text-[10px] text-[#FF2D78] tracking-wider text-center py-2 px-4 bg-[#FF2D78]/10 border border-[#FF2D78]/20">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[9px] text-[#555] tracking-[2px] uppercase mb-2">Username</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-[#0d0d0d] border-2 border-[#222] text-white text-sm tracking-wider rounded-none outline-none focus:border-[#F5C518] transition-colors"
              placeholder="your_username"
              autoComplete="username"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-[9px] text-[#555] tracking-[2px] uppercase mb-2">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-[#0d0d0d] border-2 border-[#222] text-white text-sm tracking-wider rounded-none outline-none focus:border-[#F5C518] transition-colors"
              placeholder="********"
              autoComplete="current-password"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-2 bg-[#F5C518] text-black font-bold text-[10px] tracking-[2px] uppercase hover:bg-[#ffd000] transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? 'LOGGING IN...' : 'LOG IN'}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-[10px] text-[#444] tracking-wider">
            Don&apos;t have an account?{' '}
            <Link href="/auth/signup" className="text-[#F5C518] hover:underline">
              Sign Up
            </Link>
          </p>
        </div>

        <div className="text-center mt-4">
          <Link href="/" className="text-[9px] text-[#333] tracking-[2px] uppercase hover:text-[#555] transition-colors">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
