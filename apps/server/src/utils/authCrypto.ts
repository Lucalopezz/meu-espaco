import crypto from 'node:crypto';

const SCRYPT_N = 16384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const SCRYPT_KEY_LEN = 64;
const SALT_BYTES = 16;

export interface AccessTokenPayload {
  sub: string;
  sid: string;
  email: string;
  name: string;
  iat: number;
  exp: number;
}

/**
 * Normaliza um endereço de e-mail para armazenamento e comparação case-insensitive.
 */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/**
 * Gera um hash seguro de senha utilizando `scrypt` com salt aleatório de 16 bytes,
 * retornando o formato serializado `scrypt$N$r$p$<saltHex>$<hashHex>`.
 */
export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(SALT_BYTES);
  const derived = crypto.scryptSync(password, salt, SCRYPT_KEY_LEN, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
  });
  return `scrypt$${SCRYPT_N}$${SCRYPT_R}$${SCRYPT_P}$${salt.toString('hex')}$${derived.toString('hex')}`;
}

/**
 * Verifica uma senha em texto plano contra o hash `scrypt` persistido utilizando
 * comparação em tempo constante (`timingSafeEqual`).
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 6 || parts[0] !== 'scrypt') return false;

  const n = Number(parts[1]);
  const r = Number(parts[2]);
  const p = Number(parts[3]);
  const saltHex = parts[4];
  const hashHex = parts[5];

  if (!Number.isInteger(n) || !Number.isInteger(r) || !Number.isInteger(p)) return false;
  if (!saltHex || !hashHex) return false;

  try {
    const salt = Buffer.from(saltHex, 'hex');
    const expected = Buffer.from(hashHex, 'hex');
    const derived = crypto.scryptSync(password, salt, expected.length, { N: n, r, p });
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

/**
 * Gera um token opaco criptograficamente aleatório codificado em `base64url`
 * (usado em refresh tokens e segredos persistidos localmente).
 */
export function generateOpaqueToken(bytes = 48): string {
  return crypto.randomBytes(bytes).toString('base64url');
}

/**
 * Calcula o resumo SHA-256 em hexadecimal de um token para armazenamento seguro no SQLite.
 */
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Codifica um objeto JSON em `base64url` para composição de tokens assinados.
 */
function encodeBase64UrlJson(value: unknown): string {
  return Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');
}

/**
 * Assina um access token compacto no formato JWT (`HS256`) com segredo simétrico local.
 */
export function signAccessToken(payload: AccessTokenPayload, secret: string): string {
  const headerPart = encodeBase64UrlJson({ alg: 'HS256', typ: 'JWT' });
  const payloadPart = encodeBase64UrlJson(payload);
  const signingInput = `${headerPart}.${payloadPart}`;
  const signature = crypto
    .createHmac('sha256', secret)
    .update(signingInput)
    .digest('base64url');
  return `${signingInput}.${signature}`;
}

/**
 * Valida assinatura HMAC-SHA256, estrutura e expiração de um access token,
 * retornando o payload decodificado ou `null` caso seja inválido ou expirado.
 */
export function verifyAccessToken(
  token: string,
  secret: string,
  nowEpochSec = Math.floor(Date.now() / 1000)
): AccessTokenPayload | null {
  if (!token || !secret) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  const [headerPart, payloadPart, sigPart] = parts;
  if (!headerPart || !payloadPart || !sigPart) return null;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(`${headerPart}.${payloadPart}`)
    .digest();

  let providedSig: Buffer;
  try {
    providedSig = Buffer.from(sigPart, 'base64url');
  } catch {
    return null;
  }

  if (providedSig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(providedSig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payloadPart, 'base64url').toString('utf8')) as Partial<AccessTokenPayload>;
    if (
      typeof parsed.sub !== 'string' ||
      typeof parsed.sid !== 'string' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.name !== 'string' ||
      typeof parsed.iat !== 'number' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (parsed.exp <= nowEpochSec) return null;
    return parsed as AccessTokenPayload;
  } catch {
    return null;
  }
}
