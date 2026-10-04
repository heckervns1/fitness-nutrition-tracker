import type { AuthResponse, PublicUser, RegistrationResponse } from '@fittrack/shared';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from 'react';

import { ApiError, apiRequest, loadStoredToken, setMemoryToken, setStoredToken } from '@/features/auth/api-client';

type AuthContextValue = {
  user: PublicUser | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<RegistrationResponse>;
  verifyEmail: (token: string) => Promise<void>;
  signOut: () => Promise<void>;
  clearSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const CACHED_USER_KEY = 'fittrack:auth:last-user:v1';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void (async () => {
      const token = await loadStoredToken();
      setMemoryToken(token);
      try {
        const response = await apiRequest<{ user: PublicUser }>('/api/auth/me');
        if (active) setUser(response.user);
        void AsyncStorage.setItem(CACHED_USER_KEY, JSON.stringify(response.user));
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          // Chi xoa phien khi may chu xac nhan phien het han; mat mang thi giu nguyen de dung offline.
          await setStoredToken(null);
          await AsyncStorage.removeItem(CACHED_USER_KEY);
        } else if (token) {
          const cached = await AsyncStorage.getItem(CACHED_USER_KEY).catch(() => null);
          if (cached && active) setUser(JSON.parse(cached) as PublicUser);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => { active = false; };
  }, []);

  const signIn = async (email: string, password: string) => {
    const response = await apiRequest<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    await setStoredToken(response.token ?? null);
    void AsyncStorage.setItem(CACHED_USER_KEY, JSON.stringify(response.user));
    setUser(response.user);
  };

  const register = (email: string, password: string) => apiRequest<RegistrationResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
        email,
        password,
        acceptedPrivacyVersion: '2026-07-31',
        acceptedHealthDisclaimerVersion: '2026-07-31',
    }),
  });

  const verifyEmail = async (token: string) => {
    const response = await apiRequest<AuthResponse>('/api/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
    await setStoredToken(response.token ?? null);
    void AsyncStorage.setItem(CACHED_USER_KEY, JSON.stringify(response.user));
    setUser(response.user);
  };

  const value = useMemo<AuthContextValue>(() => ({
    user,
    isLoading,
    signIn,
    register,
    verifyEmail,
    signOut: async () => {
      try {
        await apiRequest('/api/auth/logout', { method: 'POST' });
      } finally {
        await setStoredToken(null);
        await AsyncStorage.removeItem(CACHED_USER_KEY);
        setUser(null);
      }
    },
    clearSession: async () => {
      if (user) await AsyncStorage.multiRemove([
        `fittrack:user:${user.id}:onboarding-profile:v3`,
        `fittrack:user:${user.id}:fitness-data:v3`,
        `fittrack:user:${user.id}:onboarding-sync-meta:v1`,
        `fittrack:user:${user.id}:fitness-sync-meta:v1`,
        CACHED_USER_KEY,
      ]);
      await setStoredToken(null);
      setUser(null);
    },
  }), [isLoading, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
