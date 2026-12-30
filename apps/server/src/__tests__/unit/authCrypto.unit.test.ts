import assert from 'node:assert/strict';
import type { IncomingMessage } from 'node:http';
import { describe, it } from 'node:test';
import {
  generateOpaqueToken,
  hashPassword,
  hashToken,
  signAccessToken,
  verifyAccessToken,
  verifyPassword,
} from '../../utils/authCrypto.js';
import { isPublicApiRoute } from '../../utils/authPolicy.js';
import {
  ACCESS_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
  buildAuthCookies,
  buildClearAuthCookies,
  extractAccessToken,
  parseCookies,
} from '../../utils/cookies.js';

describe('Unit — authCrypto, cookies & authPolicy', () => {
  it('faz hash scrypt com salt aleatório e valida corretamente em tempo constante', () => {
    const h1 = hashPassword('minha-senha-123');
    const h2 = hashPassword('minha-senha-123');

    assert.notEqual(h1, h2, 'Salts aleatórios devem gerar hashes distintos');
    assert.equal(verifyPassword('minha-senha-123', h1), true);
    assert.equal(verifyPassword('senha-errada', h1), false);
    assert.equal(verifyPassword('minha-senha-123', 'formato-invalido'), false);
  });

  it('assina e verifica access tokens HMAC-SHA256 respeitando expiração e integridade', () => {
    const secret = generateOpaqueToken(32);
    const now = Math.floor(Date.now() / 1000);
    const token = signAccessToken(
      {
        sub: 'usr_1',
        sid: 'ses_1',
        email: 'dono@meu-espaco.local',
        name: 'Dono',
        iat: now,
        exp: now + 3600,
      },
      secret
    );

    const decoded = verifyAccessToken(token, secret, now + 10);
    assert.ok(decoded);
    assert.equal(decoded.sub, 'usr_1');
    assert.equal(decoded.sid, 'ses_1');

    // Expirado
    assert.equal(verifyAccessToken(token, secret, now + 3601), null);
    // Segredo diferente
    assert.equal(verifyAccessToken(token, 'outro-segredo', now + 10), null);
    // Payload adulterado
    const parts = token.split('.');
    assert.equal(verifyAccessToken(`${parts[0]}.${parts[1]}x.${parts[2]}`, secret, now + 10), null);

    // Hash determinístico para refresh token
    assert.equal(hashToken('tok-abc').length, 64);
    assert.equal(hashToken('tok-abc'), hashToken('tok-abc'));
  });

  it('serializa, limpa e extrai cookies HttpOnly e Bearer tokens corretamente', () => {
    const cookies = buildAuthCookies(
      { accessToken: 'acc.tok.val', refreshToken: 'ref_tok_val' },
      { accessMaxAgeSec: 604800, refreshMaxAgeSec: 15552000, secure: true }
    );
    assert.equal(cookies.length, 2);
    assert.match(cookies[0], new RegExp(`^${ACCESS_COOKIE_NAME}=`));
    assert.match(cookies[0], /HttpOnly/);
    assert.match(cookies[0], /Max-Age=604800/);
    assert.match(cookies[0], /Secure/);
    assert.match(cookies[1], new RegExp(`^${REFRESH_COOKIE_NAME}=`));
    assert.match(cookies[1], /Max-Age=15552000/);

    const cleared = buildClearAuthCookies(false);
    assert.match(cleared[0], /Max-Age=0/);
    assert.doesNotMatch(cleared[0], /Secure/);

    const parsed = parseCookies(`${ACCESS_COOKIE_NAME}=acc.tok.val; ${REFRESH_COOKIE_NAME}=ref_tok_val`);
    assert.equal(parsed[ACCESS_COOKIE_NAME], 'acc.tok.val');
    assert.equal(parsed[REFRESH_COOKIE_NAME], 'ref_tok_val');

    const mockReqCookie = {
      headers: { cookie: `${ACCESS_COOKIE_NAME}=cookie-token` },
    } as IncomingMessage;
    assert.equal(extractAccessToken(mockReqCookie), 'cookie-token');

    const mockReqBearer = {
      headers: {
        authorization: 'Bearer bearer-token',
        cookie: `${ACCESS_COOKIE_NAME}=cookie-token`,
      },
    } as IncomingMessage;
    assert.equal(extractAccessToken(mockReqBearer), 'bearer-token');
  });

  it('classifica corretamente rotas públicas e rotas protegidas da API', () => {
    assert.equal(isPublicApiRoute('GET', '/api/health'), true);
    assert.equal(isPublicApiRoute('GET', '/api/auth/status'), true);
    assert.equal(isPublicApiRoute('POST', '/api/auth/setup'), true);
    assert.equal(isPublicApiRoute('POST', '/api/auth/login'), true);
    assert.equal(isPublicApiRoute('POST', '/api/auth/refresh'), true);
    assert.equal(isPublicApiRoute('POST', '/api/auth/logout'), true);
    assert.equal(isPublicApiRoute('GET', '/api/ai/workouts.md'), true);

    assert.equal(isPublicApiRoute('POST', '/api/auth/onboarding/complete'), false);
    assert.equal(isPublicApiRoute('GET', '/api/state'), false);
    assert.equal(isPublicApiRoute('GET', '/api/workouts/plans'), false);
    assert.equal(isPublicApiRoute('GET', '/api/events'), false);
  });
});
