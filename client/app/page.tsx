'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, user } = useAuthStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth');
    } else if (user?.role === 'FORMATEUR') {
      router.push('/formateur/cours');
    } else {
      router.push('/catalogue');
    }
  }, [isAuthenticated, user, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-slate-900 mb-4">Scriptverse</h1>
        <p className="text-slate-600">Loading...</p>
      </div>
    </div>
  );
}
