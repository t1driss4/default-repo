export const getRefreshToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('refreshToken');
};

export const setRefreshToken = (token: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem('refreshToken', token);
};

export const clearRefreshToken = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('refreshToken');
};

export const clearAuthStorage = (): void => {
  if (typeof window === 'undefined') return;
  clearRefreshToken();
  localStorage.removeItem('auth-storage');
};
