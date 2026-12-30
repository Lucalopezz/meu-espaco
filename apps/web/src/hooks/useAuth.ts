import type { AuthLoginInput, AuthSetupInput, AuthUser } from '@meu-espaco/shared';
import { useCallback, useEffect, useState } from 'react';
import { authApi, registerUnauthorizedHandler } from '../lib/api';

export type AuthScreenMode = 'loading' | 'setup' | 'login' | 'authenticated';

export interface UseAuthResult {
  mode: AuthScreenMode;
  user: AuthUser | null;
  needsOnboarding: boolean;
  accessTtlDays: number;
  refreshTtlDays: number;
  submitting: boolean;
  error: string | null;
  setupAccount: (input: AuthSetupInput) => Promise<boolean>;
  login: (input: AuthLoginInput) => Promise<boolean>;
  logout: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  clearError: () => void;
}

/**
 * Gerencia o ciclo completo de autenticação local self-hosted no frontend:
 * verifica o status inicial da instância, executa renovação silenciosa quando há
 * refresh token válido, controla criação da conta inicial, login, logout e onboarding.
 */
export function useAuth(): UseAuthResult {
  const [mode, setMode] = useState<AuthScreenMode>('loading');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [needsOnboarding, setNeedsOnboarding] = useState(false);
  const [accessTtlDays, setAccessTtlDays] = useState(7);
  const [refreshTtlDays, setRefreshTtlDays] = useState(180);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const hydrateAuth = async () => {
      try {
        const status = await authApi.getStatus();
        if (!active) return;

        setAccessTtlDays(status.accessTtlDays);
        setRefreshTtlDays(status.refreshTtlDays);

        if (!status.initialized) {
          setUser(null);
          setNeedsOnboarding(false);
          setMode('setup');
          return;
        }

        if (status.authenticated && status.user) {
          setUser(status.user);
          setNeedsOnboarding(status.needsOnboarding);
          setMode('authenticated');
          return;
        }

        if (status.canRefresh) {
          try {
            const refreshed = await authApi.refresh();
            if (!active) return;
            setUser(refreshed.user);
            setNeedsOnboarding(refreshed.needsOnboarding);
            setMode('authenticated');
            return;
          } catch {
            if (!active) return;
          }
        }

        setUser(null);
        setNeedsOnboarding(false);
        setMode('login');
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Não foi possível verificar a autenticação.');
        setMode('login');
      }
    };

    void hydrateAuth();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setUser(null);
      setNeedsOnboarding(false);
      setMode('login');
    });
    return () => registerUnauthorizedHandler(null);
  }, []);

  const setupAccount = useCallback(async (input: AuthSetupInput): Promise<boolean> => {
    setSubmitting(true);
    setError(null);
    try {
      const session = await authApi.setup(input);
      setUser(session.user);
      setNeedsOnboarding(session.needsOnboarding);
      setMode('authenticated');
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar sua conta.');
      return false;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const login = useCallback(async (input: AuthLoginInput): Promise<boolean> => {
    setSubmitting(true);
    setError(null);
    try {
      const session = await authApi.login(input);
      setUser(session.user);
      setNeedsOnboarding(session.needsOnboarding);
      setMode('authenticated');
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar.');
      return false;
    } finally {
      setSubmitting(false);
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await authApi.logout();
    } catch {
      // Limpa estado local mesmo em caso de queda temporária de rede
    }
    setUser(null);
    setNeedsOnboarding(false);
    setError(null);
    setMode('login');
  }, []);

  const completeOnboarding = useCallback(async (): Promise<void> => {
    setNeedsOnboarding(false);
    try {
      const res = await authApi.completeOnboarding();
      setUser(res.user);
    } catch {
      // Mantém navegação fluida mesmo se a marcação remota falhar transitoriamente
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return {
    mode,
    user,
    needsOnboarding,
    accessTtlDays,
    refreshTtlDays,
    submitting,
    error,
    setupAccount,
    login,
    logout,
    completeOnboarding,
    clearError,
  };
}
