import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { setRefreshToken, clearAuthStorage } from '@/lib/auth';
import type { User } from '@/types/course.types';

interface AuthStore {
  user: User | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  login: (accessToken: string, refreshToken: string, user: User) => void;
  logout: () => void;
}

const SESSION_COOKIE = 'auth-session';

function setSessionCookie() {
  if (typeof document === 'undefined') return;
  document.cookie = `${SESSION_COOKIE}=1; path=/; SameSite=Strict`;
}

function clearSessionCookie() {
  if (typeof document === 'undefined') return;
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0; SameSite=Strict`;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,

      login: (accessToken: string, refreshToken: string, user: User) => {
        setRefreshToken(refreshToken);
        setSessionCookie();
        set({
          user,
          accessToken,
          isAuthenticated: true,
        });
      },

      logout: () => {
        clearAuthStorage();
        clearSessionCookie();
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'auth-storage',
      // Never persist the access token — keep it in memory only
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
