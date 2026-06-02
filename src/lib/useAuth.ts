"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCurrentUser } from './auth';
import type { User } from '@/types';

export function useAuth(requireAuth = true) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const u = getCurrentUser();
    setUser(u);
    setLoading(false);
    if (requireAuth && !u) {
      router.replace('/auth/login');
    }
  }, [requireAuth, router]);

  return { user, loading };
}
