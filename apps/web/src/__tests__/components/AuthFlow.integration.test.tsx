import { ONBOARDING_TOUR_ARTICLE_SLUG } from '@meu-espaco/shared';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from '../../App';
import { ToastProvider } from '../../components/ui/Toast';

interface MockFetchConfig {
  initialized: boolean;
  authenticated: boolean;
  needsOnboarding?: boolean;
}

/**
 * Monta um mock de `fetch` simulando o ciclo de autenticação local, criação de conta,
 * conclusão de onboarding e saúde do sistema para testes de integração da SPA.
 */
function createAuthFetchMock(initial: MockFetchConfig) {
  let state = {
    initialized: initial.initialized,
    authenticated: initial.authenticated,
    needsOnboarding: initial.needsOnboarding ?? false,
    user: initial.authenticated
      ? {
          id: 'usr_1',
          name: 'Pessoa Exemplo',
          email: 'pessoa@meu-espaco.local',
          onboardingCompleted: !(initial.needsOnboarding ?? false),
          createdAt: '2026-12-30T10:00:00.000Z',
        }
      : null,
  };
  let onboardingCompletedCalls = 0;

  const mockFn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();

    const jsonResponse = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });

    if (url === '/api/health') {
      return jsonResponse({ ok: true, service: 'meu-espaco', version: '1.11.0', port: 8095, time: new Date().toISOString() });
    }

    if (url === '/api/auth/status') {
      return jsonResponse({
        initialized: state.initialized,
        authenticated: state.authenticated,
        canRefresh: false,
        user: state.user,
        needsOnboarding: state.needsOnboarding,
        accessTtlDays: 7,
        refreshTtlDays: 180,
      });
    }

    if (url === '/api/auth/setup' && init?.method === 'POST') {
      const payload = JSON.parse(String(init.body || '{}')) as { name: string; email: string };
      state = {
        initialized: true,
        authenticated: true,
        needsOnboarding: true,
        user: {
          id: 'usr_new',
          name: payload.name,
          email: payload.email,
          onboardingCompleted: false,
          createdAt: '2026-12-30T10:00:00.000Z',
        },
      };
      return jsonResponse(
        {
          user: state.user,
          needsOnboarding: true,
          accessToken: 'acc_mock',
          refreshToken: 'ref_mock',
          accessExpiresAt: '2027-01-06T10:00:00.000Z',
          refreshExpiresAt: '2027-06-28T10:00:00.000Z',
        },
        201
      );
    }

    if (url === '/api/auth/login' && init?.method === 'POST') {
      const payload = JSON.parse(String(init.body || '{}')) as { email: string; password: string };
      if (payload.password !== 'senha-correta') {
        return jsonResponse({ error: 'E-mail ou senha inválidos.' }, 401);
      }
      state = {
        initialized: true,
        authenticated: true,
        needsOnboarding: false,
        user: {
          id: 'usr_1',
          name: 'Pessoa Exemplo',
          email: payload.email,
          onboardingCompleted: true,
          createdAt: '2026-12-30T10:00:00.000Z',
        },
      };
      return jsonResponse({
        user: state.user,
        needsOnboarding: false,
        accessToken: 'acc_mock',
        refreshToken: 'ref_mock',
        accessExpiresAt: '2027-01-06T10:00:00.000Z',
        refreshExpiresAt: '2027-06-28T10:00:00.000Z',
      });
    }

    if (url === '/api/auth/onboarding/complete' && init?.method === 'POST') {
      onboardingCompletedCalls += 1;
      state.needsOnboarding = false;
      if (state.user) state.user = { ...state.user, onboardingCompleted: true };
      return jsonResponse({ user: state.user, needsOnboarding: false });
    }

    if (url === '/api/auth/logout' && init?.method === 'POST') {
      state.authenticated = false;
      state.user = null;
      return jsonResponse({ ok: true });
    }

    if (url === '/api/state') {
      return jsonResponse({
        settings: { startHour: 5, endHour: 23, wakeTime: '06:00', sleepTime: '22:30', snapMinutes: 10, hourHeight: 58 },
        categories: [],
        routines: [],
        taskBank: [],
        weekPlan: {},
      });
    }

    if (url === '/api/integration/week') {
      return jsonResponse({ days: [] });
    }

    if (url === '/api/diet/templates' || url === '/api/workouts/plans' || url === '/api/notes') {
      return jsonResponse([]);
    }

    return jsonResponse({});
  });

  return {
    mockFn,
    getOnboardingCompletedCalls: () => onboardingCompletedCalls,
  };
}

class MockEventSource {
  addEventListener = vi.fn();
  close = vi.fn();
  onerror: ((ev: Event) => void) | null = null;
}

describe('Integration (web) — Boas-vindas, login local e redirecionamento para o Tour', () => {
  beforeEach(() => {
    window.history.replaceState(null, '', '#calendar');
    vi.stubGlobal('EventSource', MockEventSource);
    vi.stubGlobal(
      'matchMedia',
      vi.fn().mockReturnValue({
        matches: false,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('exibe boas-vindas no primeiro acesso, cria conta com e-mail local e redireciona para o Tour', async () => {
    const user = userEvent.setup();
    const { mockFn, getOnboardingCompletedCalls } = createAuthFetchMock({
      initialized: false,
      authenticated: false,
    });
    vi.stubGlobal('fetch', mockFn);

    render(
      <ToastProvider>
        <App />
      </ToastProvider>
    );

    expect(await screen.findByText(/Bem-vindo ao seu Meu Espaço/i)).toBeInTheDocument();

    // Validação estrutural de e-mail
    await user.type(screen.getByLabelText(/Seu nome/i), 'Ana Teste');
    await user.type(screen.getByLabelText(/E-mail de acesso/i), 'email-invalido');
    await user.type(screen.getByLabelText(/^Senha$/i), 'segredo123');
    await user.type(screen.getByLabelText(/Confirmar senha/i), 'segredo123');
    await user.click(screen.getByRole('button', { name: /Criar conta e iniciar tour/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(/estrutura válida/i);

    // Preenche e-mail local válido e envia
    const emailInput = screen.getByLabelText(/E-mail de acesso/i);
    await user.clear(emailInput);
    await user.type(emailInput, 'ana@casa.local');
    await user.click(screen.getByRole('button', { name: /Criar conta e iniciar tour/i }));

    // Deve redirecionar automaticamente para a nota guia de tour na Biblioteca
    expect(
      await screen.findByText(/Bem-vindo ao Meu Espaço: tour completo pelo sistema/i)
    ).toBeInTheDocument();
    expect(screen.getByText(/Conta criada com sucesso — bem-vindo, Ana!/i)).toBeInTheDocument();
    expect(window.location.hash).toBe(`#knowledge/${ONBOARDING_TOUR_ARTICLE_SLUG}`);

    await waitFor(() => {
      expect(getOnboardingCompletedCalls()).toBe(1);
    });
  });

  it('exibe tela de login quando a instância já possui conta e permite sair pelo menu Perfil', async () => {
    const user = userEvent.setup();
    const { mockFn } = createAuthFetchMock({
      initialized: true,
      authenticated: false,
    });
    vi.stubGlobal('fetch', mockFn);

    render(
      <ToastProvider>
        <App />
      </ToastProvider>
    );

    expect(await screen.findByText(/Entrar no Meu Espaço/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/E-mail/i), 'pessoa@meu-espaco.local');
    await user.type(screen.getByLabelText(/^Senha$/i), 'senha-correta');
    await user.click(screen.getByRole('button', { name: /^Entrar$/i }));

    // Entra no app autenticado e exibe dados do usuário + botão Sair no menu Perfil
    const profileButton = await screen.findByRole('button', { name: /Menu do perfil/i });
    await user.click(profileButton);
    expect(screen.getByText('Pessoa Exemplo')).toBeInTheDocument();
    expect(screen.getByText('pessoa@meu-espaco.local')).toBeInTheDocument();

    await user.click(screen.getByRole('menuitem', { name: /Sair da conta/i }));
    expect(await screen.findByText(/Entrar no Meu Espaço/i)).toBeInTheDocument();
  });
});
