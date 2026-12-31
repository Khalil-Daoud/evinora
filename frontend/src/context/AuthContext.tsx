import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { InvitationProject } from '../../../shared/models/invitation.models';

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: 'customer' | 'admin';
}

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  myProjects: InvitationProject[];
  authLoading: boolean;
  authModalOpen: boolean;
  authModalReason: string;
  openAuthModal: (reason?: string, onAuthenticated?: (token: string) => void) => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshMe: () => Promise<void>;
}

const rawApiUrl = (
  import.meta.env.VITE_API_URL || 'http://127.0.0.1:3000/api'
).replace(/\/+$/, '');
const API_BASE = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;
const TOKEN_KEY = 'evinora_auth_token';

// Persist Context reference across Vite HMR reloads to prevent "useAuth must be used inside AuthProvider" during Fast Refresh
const AuthContext: React.Context<AuthContextValue | null> =
  ((globalThis as any).__EVINORA_AUTH_CTX__ as React.Context<AuthContextValue | null>) ||
  ((globalThis as any).__EVINORA_AUTH_CTX__ = createContext<AuthContextValue | null>(null));

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(() =>
    typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null
  );
  const [user, setUser] = useState<AuthUser | null>(null);
  const [myProjects, setMyProjects] = useState<InvitationProject[]>([]);
  const [authLoading, setAuthLoading] = useState<boolean>(Boolean(token));

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalReason, setAuthModalReason] = useState('');
  const [pendingCallback, setPendingCallback] = useState<((t: string) => void) | null>(null);

  const refreshMe = useCallback(async () => {
    const activeToken = localStorage.getItem(TOKEN_KEY);
    if (!activeToken) {
      setUser(null);
      setMyProjects([]);
      setAuthLoading(false);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (!res.ok) {
        localStorage.removeItem(TOKEN_KEY);
        setToken(null);
        setUser(null);
        setMyProjects([]);
        return;
      }
      const data = await res.json();
      setUser(data.user);
      setMyProjects(data.projects || []);
    } catch {
      // Offline fallback: keep token until backend is reachable
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    // Pre-warm Render backend silently on initial load so login/register feels instant
    fetch(`${API_BASE}/health`).catch(() => {});
    refreshMe();
  }, [refreshMe]);

  const finishAuth = (newToken: string, newUser: AuthUser) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    setToken(newToken);
    setUser(newUser);
    setAuthModalOpen(false);
    refreshMe();
    if (pendingCallback) {
      const cb = pendingCallback;
      setPendingCallback(null);
      cb(newToken);
    }
  };

  const login = async (email: string, password: string) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Identifiants invalides');
    }
    finishAuth(data.token, data.user);
  };

  const register = async (fullName: string, email: string, password: string) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Impossible de créer le compte');
    }
    finishAuth(data.token, data.user);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    setMyProjects([]);
  };

  const openAuthModal = (reason = '', onAuthenticated?: (t: string) => void) => {
    setAuthModalReason(reason);
    setPendingCallback(() => onAuthenticated || null);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => {
    setAuthModalOpen(false);
    setPendingCallback(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        myProjects,
        authLoading,
        authModalOpen,
        authModalReason,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        logout,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
