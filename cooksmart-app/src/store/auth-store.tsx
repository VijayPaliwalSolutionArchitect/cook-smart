/**
 * Hydration-Gated Authentication Context (`expo-data-fetching` best practice).
 * Root layout waits for `isAuthHydrated` before rendering protected routes.
 */

import React, { createContext, useContext, useEffect, useState } from 'react';
import { authService, AuthUser } from '@/services/auth-service';

interface AuthContextValue {
  user: AuthUser | null;
  isAuthHydrated: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (params: {
    email: string;
    password: string;
    displayName: string;
    role?: 'user' | 'admin';
  }) => Promise<AuthUser>;
  loginWithGoogleToken: (accessToken: string) => Promise<AuthUser>;
  loginWithGoogleDemo: () => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isAuthHydrated, setIsAuthHydrated] = useState(false);

  useEffect(() => {
    let active = true;
    authService
      .restoreSession()
      .then((restored) => {
        if (active) setUser(restored);
      })
      .finally(() => {
        if (active) setIsAuthHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, password: string) => {
    const authed = await authService.login(email, password);
    setUser(authed);
    return authed;
  };

  const register = async (params: {
    email: string;
    password: string;
    displayName: string;
    role?: 'user' | 'admin';
  }) => {
    const created = await authService.register(params);
    setUser(created);
    return created;
  };

  const loginWithGoogleToken = async (accessToken: string) => {
    const authed = await authService.signInWithGoogleToken(accessToken);
    setUser(authed);
    return authed;
  };

  const loginWithGoogleDemo = async () => {
    const authed = await authService.signInWithGoogleDemo();
    setUser(authed);
    return authed;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthHydrated,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'admin',
        login,
        register,
        loginWithGoogleToken,
        loginWithGoogleDemo,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
