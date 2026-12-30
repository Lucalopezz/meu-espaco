import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import { createApp, type AppInstance } from '../app.js';
import { loadConfig } from '../config.js';
import { AuthRepository } from '../repositories/authRepo.js';
import { AuthService } from '../services/authService.js';

/**
 * Extrai pares `nome=valor` dos cabeçalhos `Set-Cookie` para envio em requisições seguintes.
 */
function extractCookieJar(res: Response): string {
  const rawCookies = res.headers.getSetCookie?.() ?? [];
  return rawCookies
    .map((header) => header.split(';')[0]?.trim())
    .filter(Boolean)
    .join('; ');
}

describe('Local self-hosted Auth & Onboarding API', () => {
  let app: AppInstance;
  let baseUrl: string;

  before(async () => {
    const config = loadConfig({
      port: 0,
      host: '127.0.0.1',
      dbPath: ':memory:',
      authAccessTtlSeconds: 7 * 24 * 60 * 60,
      authRefreshTtlSeconds: 180 * 24 * 60 * 60,
    });
    app = createApp(config);
    await new Promise<void>((resolve) => {
      app.server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = app.server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await app.close();
  });

  it('inicia sem conta configurada, bloqueia rotas protegidas e mantém /api/health público', async () => {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);

    const statusRes = await fetch(`${baseUrl}/api/auth/status`);
    assert.equal(statusRes.status, 200);
    const statusData = (await statusRes.json()) as {
      initialized: boolean;
      authenticated: boolean;
      canRefresh: boolean;
      needsOnboarding: boolean;
      accessTtlDays: number;
      refreshTtlDays: number;
    };
    assert.equal(statusData.initialized, false);
    assert.equal(statusData.authenticated, false);
    assert.equal(statusData.canRefresh, false);
    assert.equal(statusData.accessTtlDays, 7);
    assert.equal(statusData.refreshTtlDays, 180);

    // Rotas protegidas devem exigir autenticação
    const stateRes = await fetch(`${baseUrl}/api/state`);
    assert.equal(stateRes.status, 401);

    const workoutsRes = await fetch(`${baseUrl}/api/workouts/plans`);
    assert.equal(workoutsRes.status, 401);

    const eventsRes = await fetch(`${baseUrl}/api/events`);
    assert.equal(eventsRes.status, 401);
  });

  it('cria a conta inicial, emite cookies de sessão longa, bloqueia segundo setup e conclui onboarding', async () => {
    const setupRes = await fetch(`${baseUrl}/api/auth/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Usuário Local',
        email: 'Dono@Meu-Espaco.Local',
        password: 'minha-senha-local',
      }),
    });
    assert.equal(setupRes.status, 201);

    const setCookies = setupRes.headers.getSetCookie();
    assert.equal(setCookies.length, 2);
    assert.ok(setCookies.some((c) => c.includes('meu_espaco_access=') && c.includes('Max-Age=604800')));
    assert.ok(setCookies.some((c) => c.includes('meu_espaco_refresh=') && c.includes('Max-Age=15552000')));

    const setupBody = (await setupRes.json()) as {
      user: { name: string; email: string; onboardingCompleted: boolean };
      needsOnboarding: boolean;
      accessToken: string;
      refreshToken: string;
    };
    assert.equal(setupBody.user.name, 'Usuário Local');
    assert.equal(setupBody.user.email, 'dono@meu-espaco.local');
    assert.equal(setupBody.needsOnboarding, true);
    assert.equal(setupBody.user.onboardingCompleted, false);

    const cookieHeader = extractCookieJar(setupRes);

    // Impede criação de segunda conta após setup inicial
    const secondSetup = await fetch(`${baseUrl}/api/auth/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Outro',
        email: 'outro@local.dev',
        password: 'outra-senha',
      }),
    });
    assert.equal(secondSetup.status, 409);

    // Rota protegida funciona com o cookie HttpOnly e o perfil recebeu o nome inicial
    const profileRes = await fetch(`${baseUrl}/api/profile`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(profileRes.status, 200);
    const profile = (await profileRes.json()) as { name: string };
    assert.equal(profile.name, 'Usuário Local');

    // Conclusão do tour inicial marca onboardingCompleted = true
    const completeRes = await fetch(`${baseUrl}/api/auth/onboarding/complete`, {
      method: 'POST',
      headers: { Cookie: cookieHeader },
    });
    assert.equal(completeRes.status, 200);
    const completeBody = (await completeRes.json()) as { needsOnboarding: boolean; user: { onboardingCompleted: boolean } };
    assert.equal(completeBody.needsOnboarding, false);
    assert.equal(completeBody.user.onboardingCompleted, true);

    // Rotação via refresh token invalida o refresh antigo e mantém o acesso ativo
    const refreshRes = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: { Cookie: cookieHeader, 'Content-Type': 'application/json' },
      body: '{}',
    });
    assert.equal(refreshRes.status, 200);
    const refreshedBody = (await refreshRes.json()) as {
      accessToken: string;
      refreshToken: string;
      needsOnboarding: boolean;
    };
    assert.equal(refreshedBody.needsOnboarding, false);
    assert.notEqual(refreshedBody.refreshToken, setupBody.refreshToken);

    const oldRefreshRetry = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: setupBody.refreshToken }),
    });
    assert.equal(oldRefreshRetry.status, 401);

    const refreshedCookies = extractCookieJar(refreshRes);

    // Logout revoga a sessão imediatamente (access token deixa de valer na hora)
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: refreshedCookies },
    });
    assert.equal(logoutRes.status, 200);

    const afterLogoutState = await fetch(`${baseUrl}/api/state`, {
      headers: { Authorization: `Bearer ${refreshedBody.accessToken}` },
    });
    assert.equal(afterLogoutState.status, 401);

    // Login com senha errada falha e com senha certa autentica
    const badLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'dono@meu-espaco.local',
        password: 'senha-errada',
      }),
    });
    assert.equal(badLogin.status, 401);

    const okLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'dono@meu-espaco.local',
        password: 'minha-senha-local',
      }),
    });
    assert.equal(okLogin.status, 200);
    const okLoginBody = (await okLogin.json()) as { needsOnboarding: boolean };
    assert.equal(okLoginBody.needsOnboarding, false);
  });

  it('permite redefinir a conta proprietária via bootstrapOwnerAccount revogando sessões anteriores', () => {
    const repo = new AuthRepository(app.dbCtx.db);
    const service = new AuthService(repo, {
      accessTtlSeconds: 604800,
      refreshTtlSeconds: 15552000,
    });

    const beforeLogin = service.login({
      email: 'dono@meu-espaco.local',
      password: 'minha-senha-local',
    });
    assert.ok(service.authenticateAccessToken(beforeLogin.accessToken));

    const updated = service.bootstrapOwnerAccount({
      name: 'Proprietário Atualizado',
      email: 'novo@casa.local',
      password: 'nova-senha-bootstrap',
      onboardingCompleted: true,
    });
    assert.equal(updated.email, 'novo@casa.local');
    assert.equal(updated.onboardingCompleted, true);

    // Sessão emitida antes da redefinição foi revogada
    assert.equal(service.authenticateAccessToken(beforeLogin.accessToken), null);

    // Nova credencial funciona normalmente
    const afterLogin = service.login({
      email: 'novo@casa.local',
      password: 'nova-senha-bootstrap',
    });
    assert.equal(afterLogin.user.name, 'Proprietário Atualizado');
  });
});
