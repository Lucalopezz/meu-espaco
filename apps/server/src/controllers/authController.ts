import type { IncomingMessage } from 'node:http';
import {
  AuthLoginInputSchema,
  AuthRefreshInputSchema,
  AuthSetupInputSchema,
} from '@meu-espaco/shared';
import { unauthorized } from '../http/errors.js';
import type { RouteContext } from '../http/router.js';
import { parseBody, sendJson } from '../http/utils.js';
import type { AuthenticatedContext, AuthService } from '../services/authService.js';
import {
  buildAuthCookies,
  buildClearAuthCookies,
  extractAccessToken,
  extractRefreshTokenCookie,
  isSecureRequest,
} from '../utils/cookies.js';

export class AuthController {
  constructor(private readonly service: AuthService) {}

  getStatus = (ctx: RouteContext): void => {
    const accessToken = extractAccessToken(ctx.req);
    const refreshToken = extractRefreshTokenCookie(ctx.req);
    const status = this.service.getStatus({ accessToken, refreshToken });
    sendJson(ctx.res, 200, status);
  };

  setup = async (ctx: RouteContext): Promise<void> => {
    const body = await parseBody(ctx.req, AuthSetupInputSchema);
    const userAgent = String(ctx.req.headers['user-agent'] || '');
    const session = this.service.setupInitialAccount(body, userAgent);
    sendJson(ctx.res, 201, session, {
      'Set-Cookie': this.buildSessionCookieHeaders(ctx.req, session.accessToken, session.refreshToken),
    });
  };

  login = async (ctx: RouteContext): Promise<void> => {
    const body = await parseBody(ctx.req, AuthLoginInputSchema);
    const userAgent = String(ctx.req.headers['user-agent'] || '');
    const session = this.service.login(body, userAgent);
    sendJson(ctx.res, 200, session, {
      'Set-Cookie': this.buildSessionCookieHeaders(ctx.req, session.accessToken, session.refreshToken),
    });
  };

  refresh = async (ctx: RouteContext): Promise<void> => {
    const body = await parseBody(ctx.req, AuthRefreshInputSchema);
    const refreshToken = extractRefreshTokenCookie(ctx.req) ?? body.refreshToken ?? null;
    const userAgent = String(ctx.req.headers['user-agent'] || '');
    const session = this.service.refresh(refreshToken, userAgent);
    sendJson(ctx.res, 200, session, {
      'Set-Cookie': this.buildSessionCookieHeaders(ctx.req, session.accessToken, session.refreshToken),
    });
  };

  logout = (ctx: RouteContext): void => {
    const accessToken = extractAccessToken(ctx.req);
    const refreshToken = extractRefreshTokenCookie(ctx.req);
    const result = this.service.logout(accessToken, refreshToken);
    sendJson(ctx.res, 200, result, {
      'Set-Cookie': buildClearAuthCookies(isSecureRequest(ctx.req)),
    });
  };

  completeOnboarding = (ctx: RouteContext): void => {
    const auth = this.requireAuthenticated(ctx.req);
    const result = this.service.completeOnboarding(auth.user.id);
    sendJson(ctx.res, 200, result);
  };

  /**
   * Valida a sessão ativa da requisição (via `Authorization: Bearer` ou cookie
   * `HttpOnly`) e lança `HttpError(401)` caso não exista sessão válida.
   */
  requireAuthenticated(req: IncomingMessage): AuthenticatedContext {
    const accessToken = extractAccessToken(req);
    const auth = this.service.authenticateAccessToken(accessToken);
    if (!auth) {
      throw unauthorized('Sessão expirada ou não autenticada. Faça login para continuar.');
    }
    return auth;
  }

  /**
   * Monta os cabeçalhos `Set-Cookie` do par de tokens com os TTLs configurados no serviço.
   */
  private buildSessionCookieHeaders(
    req: IncomingMessage,
    accessToken: string,
    refreshToken: string
  ): string[] {
    return buildAuthCookies(
      { accessToken, refreshToken },
      {
        accessMaxAgeSec: this.service.getAccessTtlSeconds(),
        refreshMaxAgeSec: this.service.getRefreshTtlSeconds(),
        secure: isSecureRequest(req),
      }
    );
  }
}
