'use client';

import { useEffect, useState } from 'react';
import { authService } from '@/services/auth.service';
import { getStoredToken, setStoredToken } from '@/lib/api-client';
import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { AuthUser } from '@/types';

const USER_STORAGE_KEY = 'visitflow_user';

export function useAuth() {
  const queryClient = useQueryClient();
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const savedToken = getStoredToken();
    const savedUser =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(USER_STORAGE_KEY)
        : null;
    setToken(savedToken);
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser) as AuthUser);
      } catch {
        setUser(null);
      }
    }
    setHydrated(true);
  }, []);

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      authService.login(email, password),
    onSuccess: (data) => {
      setStoredToken(data.accessToken);
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      setToken(data.accessToken);
      setUser(data.user);
      queryClient.invalidateQueries();
    },
  });

  const logout = () => {
    setStoredToken(null);
    window.localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
    queryClient.clear();
  };

  return {
    token,
    user,
    isAuthenticated: Boolean(token),
    hydrated,
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError:
      loginMutation.error instanceof Error ? loginMutation.error.message : null,
    logout,
  };
}
