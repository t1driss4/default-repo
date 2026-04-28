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

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,

      login: (accessToken: string, refreshToken: string, user: User) => {
        setRefreshToken(refreshToken);
        set({
          user,
          accessToken,
          isAuthenticated: true,
        });
      },

      logout: () => {
        clearAuthStorage();
        set({
          user: null,
          accessToken: null,
          isAuthenticated: false,
        });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
