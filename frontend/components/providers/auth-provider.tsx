'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ReactNode,
  useContext,
  createContext,
  useSyncExternalStore,
} from 'react';

import { getStoredToken, setStoredToken } from '@/lib/api-client';
import { authService } from '@/services/auth.service';

import type { AuthUser } from '@/types';

const USER_STORAGE_KEY = 'visitflow_user';
const AUTH_CHANGE_EVENT = 'visitflow:auth-change';

interface AuthSnapshot {
  token: string | null;
  user: AuthUser | null;
}

const SERVER_SNAPSHOT: AuthSnapshot = { token: null, user: null };
let cachedRawToken: string | null = null;
let cachedRawUser: string | null = null;
let cachedSnapshot: AuthSnapshot = SERVER_SNAPSHOT;

function emitAuthChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  }
}

function subscribeAuthStore(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(AUTH_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(AUTH_CHANGE_EVENT, callback);
  };
}

function getClientAuthSnapshot(): AuthSnapshot {
  const rawToken = getStoredToken();
  const rawUser = window.localStorage.getItem(USER_STORAGE_KEY);

  if (rawToken === cachedRawToken && rawUser === cachedRawUser) {
    return cachedSnapshot;
  }

  cachedRawToken = rawToken;
  cachedRawUser = rawUser;

  let parsedUser: AuthUser | null = null;
  if (rawUser) {
    try {
      parsedUser = JSON.parse(rawUser) as AuthUser;
    } catch {
      parsedUser = null;
    }
  }

  cachedSnapshot = { token: rawToken, user: parsedUser };
  return cachedSnapshot;
}

function getServerAuthSnapshot(): AuthSnapshot {
  return SERVER_SNAPSHOT;
}

const emptySubscribe = () => () => {};

interface AuthContextValue {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
  hydrated: boolean;
  login: (credentials: { email: string; password: string }) => Promise<unknown>;
  isLoggingIn: boolean;
  loginError: string | null;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();

  const { token, user } = useSyncExternalStore(
    subscribeAuthStore,
    getClientAuthSnapshot,
    getServerAuthSnapshot,
  );

  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authService.login(email, password),
    onSuccess: (data) => {
      setStoredToken(data.accessToken);
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      emitAuthChange();
      queryClient.invalidateQueries();
    },
  });

  const logout = () => {
    setStoredToken(null);
    window.localStorage.removeItem(USER_STORAGE_KEY);
    emitAuthChange();
    queryClient.clear();
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: Boolean(token),
        hydrated,
        login: loginMutation.mutateAsync,
        isLoggingIn: loginMutation.isPending,
        loginError:
          loginMutation.error instanceof Error
            ? loginMutation.error.message
            : null,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam <AuthProvider>');
  }
  return ctx;
}
