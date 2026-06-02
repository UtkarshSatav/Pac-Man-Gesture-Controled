"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { signup, getCurrentUser } from '@/lib/auth';

const AVATAR_COLORS = [
  '#F5C518', '#FF2D78', '#00E5FF', '#66ff88', '#FFB852', '#B388FF',
];

export default function SignupPage() {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarColor, setAvatarColor] = useState(AVATAR_COLORS[0]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (getCurrentUser()) router.replace('/play');
  }, [router]);

  const validate = (): string | null => {
    if (!username.trim() || !displayName.trim() || !password || !confirmPassword) {
      return 'All fields are required';
    }
    if (username.trim().length < 3) return 'Username must be at least 3 characters';
    if (username.trim().length > 16) return 'Username must be 16 characters or less';
    if (!/^[a-zA-Z0-9_]+$/.test(username.trim())) return 'Username: letters, numbers, underscore only';
    if (displayName.trim().length > 20) return 'Display name must be 20 characters or less';
    if (password.length < 4) return 'Password must be at least 4 characters';
    if (password !== confirmPassword) return 'Passwords do not match';
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    setLoading(true);
    const result = signup(username.trim(), password, displayName.trim(), avatarColor);
    setLoading(false);

    if (result.error) { setError(result.error); return; }

    router.push('/play');
  };

  return (
    <div className="min-h-screen bg-[#080808] flex items-center justify-center relative overflow-hidden px-4 py-10">
      {/* Background */}
      <div className="absolute inset-0 opacity-[0.02]" style={{
        backgroundImage: 'radial-gradient(circle, #FF2D78 1px, transparent 1px)',
        backgroundSize: '32px 32px',
      }} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-[#FF2D78]/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="w-full max-w-sm relative z-10 animate-slide-in">
        {/* Header */}
        <div className="text-center mb-6">
          <Link href="/" className="inline-block mb-4">
            <div className="w-10 h-10 bg-[#F5C518] rounded-full mx-auto shadow-[0_0_20px_rgba(245,197,24,0.3)]" />
          </Link>
          <h1 className="font-pixel text-base sm:text-lg text-[#F5C518] tracking-wider glow-yellow">CREATE ACCOUNT</h1>
          <p className="text-[10px] text-[#444] tracking-[2px] uppercase mt-2">Join the arcade</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {error && (
            <div className="text-[10px] text-[#FF2D78] tracking-wider text-center py-2 px-4 bg-[#FF2D78]/10 border border-[#FF2D78]/20">
              {error}
            </div>
          )}

          <div>
            <label className="block text-[9px] text-[#555] tracking-[2px] uppercase mb-1.5">Username</label>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#0d0d0d] border-2 border-[#222] text-white text-sm tracking-wider rounded-none outline-none focus:border-[#F5C518] transition-colors"
              placeholder="pac_master"
              autoComplete="username"
              autoFocus
            />
            <p className="text-[8px] text-[#333] mt-1 tracking-wider">3-16 chars, letters/numbers/underscore</p>
          </div>

          <div>
            <label className="block text-[9px] text-[#555] tracking-[2px] uppercase mb-1.5">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#0d0d0d] border-2 border-[#222] text-white text-sm tracking-wider rounded-none outline-none focus:border-[#F5C518] transition-colors"
              placeholder="Player One"
              autoComplete="name"
            />
          </div>

          <div>
            <label className="block text-[9px] text-[#555] tracking-[2px] uppercase mb-1.5">Password</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#0d0d0d] border-2 border-[#222] text-white text-sm tracking-wider rounded-none outline-none focus:border-[#F5C518] transition-colors"
              placeholder="********"
              autoComplete="new-password"
            />
          </div>

          <div>
            <label className="block text-[9px] text-[#555] tracking-[2px] uppercase mb-1.5">Confirm Password</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-[#0d0d0d] border-2 border-[#222] text-white text-sm tracking-wider rounded-none outline-none focus:border-[#F5C518] transition-colors"
              placeholder="********"
              autoComplete="new-password"
            />
          </div>

          {/* Avatar Color */}
          <div>
            <label className="block text-[9px] text-[#555] tracking-[2px] uppercase mb-2">Avatar Color</label>
            <div className="flex gap-3">
              {AVATAR_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setAvatarColor(c)}
                  className={`w-8 h-8 rounded-full transition-all ${avatarColor === c ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-[#080808]' : 'opacity-60 hover:opacity-100'}`}
                  style={{ background: c }}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="flex items-center gap-3 py-3 px-4 bg-[#0d0d0d] border border-[#1a1a1a] mt-1">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-bold text-black flex-shrink-0"
              style={{ background: avatarColor }}
            >
              {(displayName || 'P')[0].toUpperCase()}
            </div>
            <div>
              <div className="text-xs text-white">{displayName || 'Player'}</div>
              <div className="text-[9px] text-[#444]">@{username || 'username'}</div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 mt-1 bg-[#F5C518] text-black font-bold text-[10px] tracking-[2px] uppercase hover:bg-[#ffd000] transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {loading ? 'CREATING...' : 'CREATE ACCOUNT'}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center mt-5">
          <p className="text-[10px] text-[#444] tracking-wider">
            Already have an account?{' '}
            <Link href="/auth/login" className="text-[#F5C518] hover:underline">
              Log In
            </Link>
          </p>
        </div>

        <div className="text-center mt-3">
          <Link href="/" className="text-[9px] text-[#333] tracking-[2px] uppercase hover:text-[#555] transition-colors">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
