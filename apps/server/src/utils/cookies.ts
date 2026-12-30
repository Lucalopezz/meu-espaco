import type { IncomingMessage } from 'node:http';
import type { TLSSocket } from 'node:tls';

export const ACCESS_COOKIE_NAME = 'meu_espaco_access';
export const REFRESH_COOKIE_NAME = 'meu_espaco_refresh';

export interface CookieSerializeOptions {
  httpOnly?: boolean;
  sameSite?: 'Lax' | 'Strict' | 'None';
  secure?: boolean;
  path?: string;
  maxAge?: number;
}

export interface AuthCookieTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthCookieOptions {
  accessMaxAgeSec: number;
  refreshMaxAgeSec: number;
  secure: boolean;
}

/**
 * Faz parse simples e seguro do cabeçalho `Cookie` de uma requisição HTTP em um mapa chave-valor.
 */
export function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const rawValue = part.slice(idx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(rawValue);
    } catch {
      result[key] = rawValue;
    }
  }
  return result;
}

/**
 * Serializa um cookie HTTP no formato compatível com o cabeçalho `Set-Cookie`.
 */
export function serializeCookie(
  name: string,
  value: string,
  options: CookieSerializeOptions = {}
): string {
  const segments = [`${name}=${encodeURIComponent(value)}`];
  segments.push(`Path=${options.path ?? '/'}`);
  if (options.maxAge !== undefined) {
    segments.push(`Max-Age=${Math.max(0, Math.floor(options.maxAge))}`);
  }
  if (options.httpOnly !== false) {
    segments.push('HttpOnly');
  }
  segments.push(`SameSite=${options.sameSite ?? 'Lax'}`);
  if (options.secure) {
    segments.push('Secure');
  }
  return segments.join('; ');
}

/**
 * Detecta se a requisição chegou via HTTPS diretamente ou através de proxy reverso
 * (`X-Forwarded-Proto: https`) para ativar a flag `Secure` nos cookies somente quando suportado.
 */
export function isSecureRequest(req: IncomingMessage): boolean {
  const forwardedProto = req.headers['x-forwarded-proto'];
  if (typeof forwardedProto === 'string') {
    const first = forwardedProto.split(',')[0]?.trim().toLowerCase();
    if (first === 'https') return true;
  }
  return Boolean((req.socket as TLSSocket | undefined)?.encrypted);
}

/**
 * Extrai o token Bearer do cabeçalho `Authorization` quando presente.
 */
export function extractBearerToken(req: IncomingMessage): string | null {
  const header = req.headers.authorization;
  if (!header || !header.toLowerCase().startsWith('bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

/**
 * Extrai o access token da requisição priorizando `Authorization: Bearer` e fazendo fallback
 * para o cookie `HttpOnly` de sessão.
 */
export function extractAccessToken(req: IncomingMessage): string | null {
  const bearer = extractBearerToken(req);
  if (bearer) return bearer;
  const cookies = parseCookies(req.headers.cookie);
  return cookies[ACCESS_COOKIE_NAME] || null;
}

/**
 * Extrai o refresh token da requisição a partir do cookie `HttpOnly` dedicado.
 */
export function extractRefreshTokenCookie(req: IncomingMessage): string | null {
  const cookies = parseCookies(req.headers.cookie);
  return cookies[REFRESH_COOKIE_NAME] || null;
}

/**
 * Constrói os cabeçalhos `Set-Cookie` para gravar o par de tokens de acesso e renovação.
 */
export function buildAuthCookies(tokens: AuthCookieTokens, opts: AuthCookieOptions): string[] {
  return [
    serializeCookie(ACCESS_COOKIE_NAME, tokens.accessToken, {
      httpOnly: true,
      sameSite: 'Lax',
      secure: opts.secure,
      path: '/',
      maxAge: opts.accessMaxAgeSec,
    }),
    serializeCookie(REFRESH_COOKIE_NAME, tokens.refreshToken, {
      httpOnly: true,
      sameSite: 'Lax',
      secure: opts.secure,
      path: '/',
      maxAge: opts.refreshMaxAgeSec,
    }),
  ];
}

/**
 * Constrói os cabeçalhos `Set-Cookie` com `Max-Age=0` para limpar ambos os cookies no logout.
 */
export function buildClearAuthCookies(secure: boolean): string[] {
  return [
    serializeCookie(ACCESS_COOKIE_NAME, '', {
      httpOnly: true,
      sameSite: 'Lax',
      secure,
      path: '/',
      maxAge: 0,
    }),
    serializeCookie(REFRESH_COOKIE_NAME, '', {
      httpOnly: true,
      sameSite: 'Lax',
      secure,
      path: '/',
      maxAge: 0,
    }),
  ];
}
