import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { AuthResponse } from '../types/api';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role?: 'user' | 'admin' | 'USER' | 'ADMIN';
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  completeLogin: (response: AuthResponse) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => {
    try {
      return typeof window === 'undefined' ? null : window.localStorage.getItem('eventbook_token');
    } catch {
      return null;
    }
  });
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const stored =
        typeof window === 'undefined' ? null : window.localStorage.getItem('eventbook_user');
      return stored ? (JSON.parse(stored) as AuthUser) : null;
    } catch {
      return null;
    }
  });

  const completeLogin = useCallback((response: AuthResponse) => {
    const nextToken = response.accessToken ?? response.token;
    if (!nextToken) return;
    setToken(nextToken);
    try {
      window.localStorage.setItem('eventbook_token', nextToken);
      if (response.user) {
        const normalizedUser: AuthUser = {
          ...response.user,
          role: normalizeRole(response.user.role),
        };
        setUser(normalizedUser);
        window.localStorage.setItem('eventbook_user', JSON.stringify(normalizedUser));
      }
    } catch {
      // Keep the in-memory session even if storage is unavailable.
    }
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    try {
      window.localStorage.removeItem('eventbook_token');
      window.localStorage.removeItem('eventbook_user');
    } catch {
      // Storage is optional for the current session.
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      completeLogin,
      logout,
    }),
    [completeLogin, logout, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

function normalizeRole(role?: 'user' | 'admin' | 'USER' | 'ADMIN') {
  return role?.toLowerCase() as 'user' | 'admin' | undefined;
}
