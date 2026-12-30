import type { AuthController } from '../controllers/authController.js';
import type { Router } from '../http/router.js';

/**
 * Registra as rotas de autenticação local self-hosted, renovação de sessão e onboarding.
 */
export function registerAuthRoutes(router: Router, ctrl: AuthController): void {
  router.get('/api/auth/status', ctrl.getStatus);
  router.post('/api/auth/setup', ctrl.setup);
  router.post('/api/auth/login', ctrl.login);
  router.post('/api/auth/refresh', ctrl.refresh);
  router.post('/api/auth/logout', ctrl.logout);
  router.post('/api/auth/onboarding/complete', ctrl.completeOnboarding);
}
