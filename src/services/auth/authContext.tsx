import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { apiRequest } from '@/services/api/apiClient';
import { safeLogger } from '@/services/logging/safeLogger';
import {
  clearSessionCredentials,
  getSecureItem,
  SECURE_KEYS,
  setSecureItem,
} from '@/services/security/secureStorage';
import type { ThemeMode } from '@/constants/theme';

export interface AuthUser {
  readonly id: string;
  readonly name: string;
  readonly email: string;
  readonly preferences: {
    readonly themeMode: ThemeMode;
    readonly hapticsEnabled: boolean;
    readonly notificationsEnabled: boolean;
  };
}

interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

interface AuthContextValue {
  readonly status: 'loading' | 'authenticated' | 'unauthenticated';
  readonly user: AuthUser | null;
  readonly login: (email: string, password: string) => Promise<void>;
  readonly register: (name: string, email: string, password: string) => Promise<void>;
  readonly logout: () => Promise<void>;
  readonly refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<'loading' | 'authenticated' | 'unauthenticated'>(
    'loading',
  );
  const [user, setUser] = useState<AuthUser | null>(null);

  const restoreSession = useCallback(async () => {
    try {
      const token = await getSecureItem(SECURE_KEYS.sessionToken);
      if (!token) {
        setUser(null);
        setStatus('unauthenticated');
        return;
      }
      const res = await apiRequest<{ user: AuthUser }>('/auth/me');
      setUser(res.user);
      setStatus('authenticated');
    } catch (error) {
      safeLogger.info('No active cloud session restored');
      await clearSessionCredentials();
      setUser(null);
      setStatus('unauthenticated');
      void error;
    }
  }, []);

  useEffect(() => {
    void restoreSession();
  }, [restoreSession]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      auth: false,
      body: { email, password },
    });
    await Promise.all([
      setSecureItem(SECURE_KEYS.sessionToken, res.accessToken),
      setSecureItem(SECURE_KEYS.refreshToken, res.refreshToken),
    ]);
    setUser(res.user);
    setStatus('authenticated');
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const res = await apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      auth: false,
      body: { name, email, password },
    });
    await Promise.all([
      setSecureItem(SECURE_KEYS.sessionToken, res.accessToken),
      setSecureItem(SECURE_KEYS.refreshToken, res.refreshToken),
    ]);
    setUser(res.user);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(async () => {
    try {
      const refreshToken = await getSecureItem(SECURE_KEYS.refreshToken);
      if (refreshToken) {
        await apiRequest('/auth/logout', {
          method: 'POST',
          auth: false,
          body: { refreshToken },
        });
      }
    } catch (error) {
      safeLogger.warn('Logout server revocation skipped');
      void error;
    } finally {
      await clearSessionCredentials();
      setUser(null);
      setStatus('unauthenticated');
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      login,
      register,
      logout,
      refreshProfile: restoreSession,
    }),
    [status, user, login, register, logout, restoreSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
