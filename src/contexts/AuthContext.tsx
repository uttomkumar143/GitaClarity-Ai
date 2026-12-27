import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { resolveApiBaseUrl } from '../services/knowledgeSync';
import type { Language } from '../types/gita';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  isVerified: boolean;
  createdAt: string;
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  code?: string;
  email?: string;
  verificationRequired?: boolean;
  emailDelivered?: boolean;
  deliveryStatus?: string;
  retryAfterSeconds?: number;
  expiresInSeconds?: number;
  devOtpPreview?: string;
  message?: string;
}

export interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  authAvailable: boolean;
  openAuthModal: (initialTab?: 'login' | 'register' | 'forgot') => void;
  closeAuthModal: () => void;
  authModalOpen: boolean;
  authModalTab: 'login' | 'register' | 'forgot';
  register: (params: { email: string; password: string; displayName: string; lang: Language }) => Promise<AuthActionResult>;
  verifyCode: (params: { email: string; code: string }) => Promise<AuthActionResult>;
  resendCode: (params: { email: string; purpose: 'verify_email' | 'reset_password'; lang: Language }) => Promise<AuthActionResult>;
  login: (params: { email: string; password: string }) => Promise<AuthActionResult>;
  forgotPassword: (params: { email: string; lang: Language }) => Promise<AuthActionResult>;
  resetPassword: (params: { email: string; code: string; newPassword: string }) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<AuthActionResult>;
}

const SESSION_STORAGE_KEY = 'gitaclarity_auth_session_v1';

function readStoredSessionToken(): string | null {
  try {
    if (typeof window === 'undefined') return null;
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    return raw && raw.length >= 24 ? raw : null;
  } catch {
    return null;
  }
}

function writeStoredSessionToken(token: string | null): void {
  try {
    if (typeof window === 'undefined') return;
    if (token) window.sessionStorage.setItem(SESSION_STORAGE_KEY, token);
    else window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage unavailability in strict private browsing modes
  }
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register' | 'forgot'>('login');

  const baseUrl = useMemo(() => resolveApiBaseUrl(), []);
  const authAvailable = Boolean(baseUrl);

  const authFetch = useCallback(
    async (path: string, init: RequestInit = {}): Promise<{ status: number; body: Record<string, unknown> } | null> => {
      if (!baseUrl) return null;
      const headers = new Headers(init.headers);
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const token = readStoredSessionToken();
      if (token && !headers.has('Authorization')) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      try {
        const res = await fetch(`${baseUrl}${path}`, {
          ...init,
          headers,
          credentials: 'include',
        });
        const body = (await res.json().catch(() => ({}))) as Record<string, unknown>;
        return { status: res.status, body };
      } catch {
        return null;
      }
    },
    [baseUrl]
  );

  // Silent background check ONLY if a session token exists or user chooses to sign in.
  // Never blocks guest experience or throws errors into the console.
  useEffect(() => {
    const token = readStoredSessionToken();
    if (!baseUrl || !token) return;
    let active = true;
    setLoading(true);
    void authFetch('/api/v1/auth/me', { method: 'GET' })
      .then((res) => {
        if (!active) return;
        if (res && res.status === 200 && res.body.user) {
          setUser(res.body.user as AuthUser);
        } else if (res && res.status === 401) {
          writeStoredSessionToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [baseUrl, authFetch]);

  const openAuthModal = useCallback((initialTab: 'login' | 'register' | 'forgot' = 'login') => {
    setAuthModalTab(initialTab);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const register = useCallback(
    async (params: { email: string; password: string; displayName: string; lang: Language }): Promise<AuthActionResult> => {
      const res = await authFetch('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      if (!res) {
        return { ok: false, code: 'NETWORK_ERROR', error: 'Unable to reach account service right now. You can continue as a guest.' };
      }
      if (res.status >= 400) {
        return {
          ok: false,
          code: String(res.body.code ?? 'ERROR'),
          error: String(res.body.error ?? 'Could not create account.'),
          retryAfterSeconds: typeof res.body.retryAfterSeconds === 'number' ? res.body.retryAfterSeconds : undefined,
        };
      }
      return {
        ok: true,
        email: String(res.body.email ?? params.email),
        verificationRequired: Boolean(res.body.verificationRequired),
        emailDelivered: Boolean(res.body.emailDelivered),
        deliveryStatus: typeof res.body.deliveryStatus === 'string' ? res.body.deliveryStatus : undefined,
        expiresInSeconds: typeof res.body.expiresInSeconds === 'number' ? res.body.expiresInSeconds : undefined,
        devOtpPreview: typeof res.body.devOtpPreview === 'string' ? res.body.devOtpPreview : undefined,
      };
    },
    [authFetch]
  );

  const verifyCode = useCallback(
    async (params: { email: string; code: string }): Promise<AuthActionResult> => {
      const res = await authFetch('/api/v1/auth/verify-code', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      if (!res) {
        return { ok: false, code: 'NETWORK_ERROR', error: 'Unable to verify right now. Please try again.' };
      }
      if (res.status >= 400) {
        return {
          ok: false,
          code: String(res.body.code ?? 'ERROR'),
          error: String(res.body.error ?? 'Invalid verification code.'),
        };
      }
      if (typeof res.body.sessionToken === 'string') {
        writeStoredSessionToken(res.body.sessionToken);
      }
      if (res.body.user) {
        setUser(res.body.user as AuthUser);
      }
      return { ok: true };
    },
    [authFetch]
  );

  const resendCode = useCallback(
    async (params: { email: string; purpose: 'verify_email' | 'reset_password'; lang: Language }): Promise<AuthActionResult> => {
      const res = await authFetch('/api/v1/auth/resend-code', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      if (!res) {
        return { ok: false, code: 'NETWORK_ERROR', error: 'Unable to send a new code right now.' };
      }
      if (res.status >= 400) {
        return {
          ok: false,
          code: String(res.body.code ?? 'ERROR'),
          error: String(res.body.error ?? 'Please wait before trying again.'),
          retryAfterSeconds: typeof res.body.retryAfterSeconds === 'number' ? res.body.retryAfterSeconds : undefined,
        };
      }
      return {
        ok: true,
        emailDelivered: Boolean(res.body.emailDelivered),
        deliveryStatus: typeof res.body.deliveryStatus === 'string' ? res.body.deliveryStatus : undefined,
        devOtpPreview: typeof res.body.devOtpPreview === 'string' ? res.body.devOtpPreview : undefined,
      };
    },
    [authFetch]
  );

  const login = useCallback(
    async (params: { email: string; password: string }): Promise<AuthActionResult> => {
      const res = await authFetch('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      if (!res) {
        return { ok: false, code: 'NETWORK_ERROR', error: 'Unable to sign in right now. You can continue as a guest.' };
      }
      if (res.status === 403 && res.body.verificationRequired) {
        return {
          ok: false,
          code: 'EMAIL_NOT_VERIFIED',
          verificationRequired: true,
          email: String(res.body.email ?? params.email),
          error: String(res.body.error ?? 'Please verify your email first.'),
        };
      }
      if (res.status >= 400) {
        return {
          ok: false,
          code: String(res.body.code ?? 'ERROR'),
          error: String(res.body.error ?? 'Invalid email or password.'),
        };
      }
      if (typeof res.body.sessionToken === 'string') {
        writeStoredSessionToken(res.body.sessionToken);
      }
      if (res.body.user) {
        setUser(res.body.user as AuthUser);
      }
      return { ok: true };
    },
    [authFetch]
  );

  const forgotPassword = useCallback(
    async (params: { email: string; lang: Language }): Promise<AuthActionResult> => {
      const res = await authFetch('/api/v1/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      if (!res) {
        return { ok: false, code: 'NETWORK_ERROR', error: 'Unable to reach account service right now.' };
      }
      if (res.status >= 400) {
        return {
          ok: false,
          code: String(res.body.code ?? 'ERROR'),
          error: String(res.body.error ?? 'Could not process request.'),
        };
      }
      return {
        ok: true,
        message: typeof res.body.message === 'string' ? res.body.message : undefined,
        deliveryStatus: typeof res.body.deliveryStatus === 'string' ? res.body.deliveryStatus : undefined,
        devOtpPreview: typeof res.body.devOtpPreview === 'string' ? res.body.devOtpPreview : undefined,
      };
    },
    [authFetch]
  );

  const resetPassword = useCallback(
    async (params: { email: string; code: string; newPassword: string }): Promise<AuthActionResult> => {
      const res = await authFetch('/api/v1/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify(params),
      });
      if (!res) {
        return { ok: false, code: 'NETWORK_ERROR', error: 'Unable to reset password right now.' };
      }
      if (res.status >= 400) {
        return {
          ok: false,
          code: String(res.body.code ?? 'ERROR'),
          error: String(res.body.error ?? 'Could not reset password.'),
        };
      }
      writeStoredSessionToken(null);
      setUser(null);
      return {
        ok: true,
        message: typeof res.body.message === 'string' ? res.body.message : undefined,
      };
    },
    [authFetch]
  );

  const logout = useCallback(async () => {
    await authFetch('/api/v1/auth/logout', { method: 'POST' });
    writeStoredSessionToken(null);
    setUser(null);
  }, [authFetch]);

  const deleteAccount = useCallback(async (): Promise<AuthActionResult> => {
    const res = await authFetch('/api/v1/auth/account', { method: 'DELETE' });
    if (!res) {
      return { ok: false, code: 'NETWORK_ERROR', error: 'Unable to delete account right now.' };
    }
    if (res.status >= 400) {
      return {
        ok: false,
        code: String(res.body.code ?? 'ERROR'),
        error: String(res.body.error ?? 'Could not delete account.'),
      };
    }
    writeStoredSessionToken(null);
    setUser(null);
    return { ok: true };
  }, [authFetch]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      authAvailable,
      openAuthModal,
      closeAuthModal,
      authModalOpen,
      authModalTab,
      register,
      verifyCode,
      resendCode,
      login,
      forgotPassword,
      resetPassword,
      logout,
      deleteAccount,
    }),
    [
      user,
      loading,
      authAvailable,
      openAuthModal,
      closeAuthModal,
      authModalOpen,
      authModalTab,
      register,
      verifyCode,
      resendCode,
      login,
      forgotPassword,
      resetPassword,
      logout,
      deleteAccount,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
