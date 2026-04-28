'use client';

import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/store/auth.store';
import api from '@/lib/api';
import type { User } from '@/types/course.types';

/**
 * On first mount, if the user was previously authenticated (persisted flag),
 * call GET /auth/me to rehydrate the user profile and refresh the access token.
 * The axios interceptor in api.ts handles 401 → refresh token rotation automatically.
 */
export function useSessionHydration() {
  const { isAuthenticated, login, logout } = useAuthStore();
  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;

    if (!isAuthenticated) return;

    api
      .get<{ success: boolean; data: User }>('/auth/me')
      .then(({ data }) => {
        if (data.success && data.data) {
          const { accessToken } = useAuthStore.getState();
          const refreshToken = localStorage.getItem('refreshToken') ?? '';
          login(accessToken ?? '', refreshToken, data.data);
        }
      })
      .catch(() => {
        logout();
      });
  }, []);
}
