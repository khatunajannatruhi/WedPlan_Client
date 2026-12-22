'use client';
import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authClient } from '@/lib/auth-client';
import { api, setStoredToken } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [blockedError, setBlockedError] = useState(null);

  const syncAuth = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/token', {
        method: 'GET',
        cache: 'no-store',
        credentials: 'include',
      });

      if (res.status === 403) {
        const data = await res.json().catch(() => ({}));
        setStoredToken(null);
        setBlockedError(data.message || 'Your account has been suspended by an administrator.');
        setUser(data.user || null);
        setLoading(false);
        return data.user || null;
      }

      if (!res.ok) {
        setStoredToken(null);
        setBlockedError(null);
        setUser(null);
        setLoading(false);
        return null;
      }

      const data = await res.json();
      setStoredToken(data.token);
      setBlockedError(null);
      setUser(data.user);
      setLoading(false);
      return data.user;
    } catch {
      setStoredToken(null);
      setUser(null);
      setLoading(false);
      return null;
    }
  }, []);

  useEffect(() => {
    syncAuth();
  }, [syncAuth]);

  const signInWithEmail = async (email, password) => {
    const res = await authClient.signIn.email({ email, password });
    if (res?.error) {
      throw new Error(res.error.message || 'Invalid email or password.');
    }
    const syncedUser = await syncAuth();
    return syncedUser;
  };

  const signUpWithEmail = async ({ name, email, password, image, role, businessName }) => {
    const safeRole = role === 'vendor' ? 'vendor' : 'customer';
    const res = await authClient.signUp.email({
      name,
      email,
      password,
      image: image || '',
      role: safeRole,
      businessName: safeRole === 'vendor' ? businessName || '' : '',
    });
    if (res?.error) {
      throw new Error(res.error.message || 'Registration failed.');
    }
    const syncedUser = await syncAuth();
    return syncedUser;
  };

  const signInWithGoogle = async (callbackURL = '/dashboard') => {
    const res = await authClient.signIn.social({
      provider: 'google',
      callbackURL,
      errorCallbackURL: '/sign-in',
    });
    if (res?.error) {
      throw new Error(res.error.message || 'Google sign-in failed.');
    }
  };

  const signOut = async () => {
    try {
      await authClient.signOut();
    } catch {}
    try {
      await api.post('/jwt/logout');
    } catch {}
    setStoredToken(null);
    setBlockedError(null);
    setUser(null);
  };

  const updateLocalUser = (nextUser) => {
    setUser((prev) => ({ ...(prev || {}), ...(nextUser || {}) }));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        blockedError,
        refreshUser: syncAuth,
        updateLocalUser,
        signInWithEmail,
        signUpWithEmail,
        signInWithGoogle,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
