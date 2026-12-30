const PUBLIC_EXACT_ROUTES = new Set<string>([
  'GET /api/health',
  'GET /api/auth/status',
  'POST /api/auth/setup',
  'POST /api/auth/login',
  'POST /api/auth/refresh',
  'POST /api/auth/logout',
]);

/**
 * Determina se uma rota `/api/*` pode ser acessada sem sessão autenticada
 * (endpoints públicos de saúde, fluxo de autenticação e endpoints `/api/ai/*`
 * protegidos de forma independente por `AI_READ_TOKEN`).
 */
export function isPublicApiRoute(method: string, pathname: string): boolean {
  const normalizedMethod = method.toUpperCase();
  if (PUBLIC_EXACT_ROUTES.has(`${normalizedMethod} ${pathname}`)) {
    return true;
  }
  if (pathname === '/api/ai' || pathname.startsWith('/api/ai/')) {
    return true;
  }
  return false;
}
