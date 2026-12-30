import crypto from 'node:crypto';
import type { CheckinImageMime } from '@meu-espaco/shared';

const ENCRYPTED_MAGIC = Buffer.from('MEE1', 'ascii'); // 4 bytes
const IV_LENGTH = 12; // 96-bit recommended IV for AES-256-GCM
const AUTH_TAG_LENGTH = 16; // 128-bit GCM auth tag
const HEADER_LENGTH = ENCRYPTED_MAGIC.length + IV_LENGTH + AUTH_TAG_LENGTH;

export const MAX_CHECKIN_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

/**
 * Deriva uma chave simétrica exata de 32 bytes (256 bits) via SHA-256 a partir
 * do segredo fornecido em `MEDIA_ENCRYPTION_KEY` ou gerado localmente.
 */
export function deriveMediaKey(rawSecret: string): Buffer {
  return crypto.createHash('sha256').update(rawSecret, 'utf8').digest();
}

/**
 * Criptografa um buffer de imagem com AES-256-GCM e IV aleatório de 12 bytes,
 * retornando o formato binário `[MEE1][12B IV][16B AuthTag][Ciphertext]`.
 */
export function encryptMediaBuffer(plain: Buffer, key: Buffer): Buffer {
  if (key.length !== 32) {
    throw new Error('Chave de criptografia de mídia deve possuir 32 bytes.');
  }
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plain), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([ENCRYPTED_MAGIC, iv, authTag, encrypted]);
}

/**
 * Descriptografa um blob `.enc` validando cabeçalho `MEE1` e tag de autenticidade GCM.
 * Lança erro caso o arquivo esteja corrompido, adulterado ou a chave não corresponda.
 */
export function decryptMediaBuffer(payload: Buffer, key: Buffer): Buffer {
  if (key.length !== 32) {
    throw new Error('Chave de descriptografia de mídia deve possuir 32 bytes.');
  }
  if (payload.length <= HEADER_LENGTH) {
    throw new Error('Arquivo de imagem criptografado inválido ou truncado.');
  }
  const magic = payload.subarray(0, ENCRYPTED_MAGIC.length);
  if (!crypto.timingSafeEqual(magic, ENCRYPTED_MAGIC)) {
    throw new Error('Assinatura de arquivo criptografado não reconhecida.');
  }

  const ivStart = ENCRYPTED_MAGIC.length;
  const tagStart = ivStart + IV_LENGTH;
  const dataStart = tagStart + AUTH_TAG_LENGTH;

  const iv = payload.subarray(ivStart, tagStart);
  const authTag = payload.subarray(tagStart, dataStart);
  const ciphertext = payload.subarray(dataStart);

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
}

/**
 * Decodifica uma imagem em base64 (aceitando opcionalmente prefixo `data:image/...;base64,`)
 * para um `Buffer` binário validado.
 */
export function decodeBase64Image(raw: string): Buffer {
  const cleaned = raw.trim().replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '');
  if (!cleaned || !/^[A-Za-z0-9+/=\s]+$/.test(cleaned)) {
    throw new Error('Conteúdo base64 da imagem inválido.');
  }
  return Buffer.from(cleaned, 'base64');
}

/**
 * Inspeciona os magic bytes iniciais de um buffer para confirmar se corresponde
 * legitimamente a uma imagem JPEG, PNG ou WebP (evita upload de payloads não-imagem).
 */
export function detectImageMimeFromMagicBytes(buf: Buffer): CheckinImageMime | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}
