'use client';

import { useEffect, useRef } from 'react';
import { useAuthStore } from '@/store/auth.store';
import api from '@/lib/api';
import type { User } from '@/types/course.types';

/**
 * Verifies the persisted access token against GET /auth/me on first mount.
 * Keeps the Zustand user object fresh after a page reload.
 * If the token is expired but a refresh token exists, the axios interceptor
 * in api.ts handles the rotation automatically.
 */
export function useSessionHydration() {
  const { accessToken, isAuthenticated, login, logout } = useAuthStore();
  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;

    if (!accessToken || !isAuthenticated) return;

    api
      .get<{ success: boolean; data: User }>('/auth/me')
      .then(({ data }) => {
        if (data.success && data.data) {
          const refreshToken = localStorage.getItem('refreshToken') ?? '';
          login(accessToken, refreshToken, data.data);
        }
      })
      .catch(() => {
        // 401 or network failure after interceptor retries → clear session
        logout();
      });
  }, []);
}
