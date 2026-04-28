'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';

export function Navigation() {
  const router = useRouter();
  const { isAuthenticated, user, logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push('/auth');
  };

  if (!isAuthenticated) return null;

  return (
    <nav className="bg-slate-900 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
        <Link href="/" className="text-xl font-bold">
          Scriptverse
        </Link>

        <div className="flex items-center gap-6">
          {user?.role === 'FORMATEUR' ? (
            <>
              <Link href="/formateur/cours" className="hover:text-slate-300">
                Mes cours
              </Link>
            </>
          ) : (
            <>
              <Link href="/catalogue" className="hover:text-slate-300">
                Catalogue
              </Link>
              <Link href="/dashboard" className="hover:text-slate-300">
                Tableau de bord
              </Link>
            </>
          )}

          <div className="flex items-center gap-3 pl-6 border-l border-slate-700">
            <span className="text-sm text-slate-300">{user?.email}</span>
            <button
              onClick={handleLogout}
              className="px-3 py-2 bg-red-600 hover:bg-red-700 rounded text-sm"
            >
              Déconnexion
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
