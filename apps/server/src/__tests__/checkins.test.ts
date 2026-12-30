import assert from 'node:assert/strict';
import fs from 'node:fs';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createApp, type AppInstance } from '../app.js';
import { loadConfig } from '../config.js';
import {
  decryptMediaBuffer,
  deriveMediaKey,
  detectImageMimeFromMagicBytes,
  encryptMediaBuffer,
} from '../utils/mediaCrypto.js';

// PNG 1x1 válido mínimo (67 bytes)
const TINY_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
const TINY_PNG_BUFFER = Buffer.from(TINY_PNG_BASE64, 'base64');

describe('Encrypted Body Check-ins & Progress Photos API', () => {
  let app: AppInstance;
  let baseUrl: string;
  let accessToken: string;
  let tempMediaDir: string;

  before(async () => {
    tempMediaDir = fs.mkdtempSync(path.join(os.tmpdir(), 'meu-espaco-checkins-test-'));
    app = createApp(
      loadConfig({
        port: 0,
        host: '127.0.0.1',
        dbPath: ':memory:',
        mediaDir: tempMediaDir,
        mediaEncryptionKey: 'chave-super-secreta-de-teste-checkins',
        backupIncludeMedia: false,
      })
    );
    await new Promise<void>((resolve) => {
      app.server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = app.server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;

    const setupRes = await fetch(`${baseUrl}/api/auth/setup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Usuário Checkin',
        email: 'checkin@meu-espaco.local',
        password: 'senha-checkin-segura',
      }),
    });
    const setupBody = (await setupRes.json()) as { accessToken: string };
    accessToken = setupBody.accessToken;
  });

  after(async () => {
    await app.close();
    fs.rmSync(tempMediaDir, { recursive: true, force: true });
  });

  it('criptografa e descriptografa buffers em AES-256-GCM rejeitando chave errada e adulteração', () => {
    const key = deriveMediaKey('minha-chave-1');
    const wrongKey = deriveMediaKey('outra-chave-2');

    const enc1 = encryptMediaBuffer(TINY_PNG_BUFFER, key);
    const enc2 = encryptMediaBuffer(TINY_PNG_BUFFER, key);

    assert.equal(enc1.subarray(0, 4).toString('ascii'), 'MEE1');
    assert.notDeepEqual(enc1, enc2, 'IV aleatório deve gerar ciphertexts distintos');
    assert.deepEqual(decryptMediaBuffer(enc1, key), TINY_PNG_BUFFER);

    // Chave errada falha na verificação da tag GCM
    assert.throws(() => decryptMediaBuffer(enc1, wrongKey));

    // Bit adulterado falha na autenticação GCM
    const tampered = Buffer.from(enc1);
    tampered[tampered.length - 1] ^= 0xff;
    assert.throws(() => decryptMediaBuffer(tampered, key));

    assert.equal(detectImageMimeFromMagicBytes(TINY_PNG_BUFFER), 'image/png');
    assert.equal(detectImageMimeFromMagicBytes(Buffer.from('<html>not image</html>')), null);
  });

  it('salva foto criptografada (.enc) em disco, vincula ao peso da mesma data, entrega descriptografada sob auth e remove do disco ao excluir', async () => {
    // Sem autenticação deve bloquear
    const unauth = await fetch(`${baseUrl}/api/profile/checkins`);
    assert.equal(unauth.status, 401);

    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    };

    // Registra peso no mesmo dia do check-in
    const weightRes = await fetch(`${baseUrl}/api/profile/weights`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        logDate: '2026-12-28',
        weightKg: 76.2,
        fasting: true,
        notes: 'Manhã de check-in',
        syncCurrentWeight: true,
      }),
    });
    assert.equal(weightRes.status, 201);

    // Rejeita arquivo falso (não-imagem)
    const fakeRes = await fetch(`${baseUrl}/api/profile/checkins/photos`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        logDate: '2026-12-28',
        pose: 'front',
        mimeType: 'image/png',
        imageBase64: Buffer.from('isto-nao-e-uma-imagem-valida').toString('base64'),
      }),
    });
    assert.equal(fakeRes.status, 400);

    // Envia foto válida
    const uploadRes = await fetch(`${baseUrl}/api/profile/checkins/photos`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        logDate: '2026-12-28',
        pose: 'front',
        mimeType: 'image/png',
        imageBase64: TINY_PNG_BASE64,
        notes: 'Semana 1',
      }),
    });
    assert.equal(uploadRes.status, 201);
    const created = (await uploadRes.json()) as { id: string; url: string; pose: string };
    assert.equal(created.pose, 'front');

    // Confirma que no disco existe apenas arquivo .enc criptografado (não PNG em claro)
    const encPath = path.join(tempMediaDir, `${created.id}.enc`);
    assert.equal(fs.existsSync(encPath), true);
    const diskBytes = fs.readFileSync(encPath);
    assert.equal(diskBytes.subarray(0, 4).toString('ascii'), 'MEE1');
    assert.equal(detectImageMimeFromMagicBytes(diskBytes), null);

    // Lista check-ins confirmando vínculo com peso da data + flags de segurança/backup
    const listRes = await fetch(`${baseUrl}/api/profile/checkins`, { headers: authHeaders });
    assert.equal(listRes.status, 200);
    const listData = (await listRes.json()) as {
      totalPhotos: number;
      encryptedAtRest: boolean;
      customKeyConfigured: boolean;
      backupIncludeMedia: boolean;
      checkins: Array<{
        logDate: string;
        weightKg: number | null;
        movingAvg7dKg: number | null;
        photos: Array<{ id: string }>;
      }>;
    };
    assert.equal(listData.totalPhotos, 1);
    assert.equal(listData.encryptedAtRest, true);
    assert.equal(listData.customKeyConfigured, true);
    assert.equal(listData.backupIncludeMedia, false);
    assert.equal(listData.checkins[0].logDate, '2026-12-28');
    assert.equal(listData.checkins[0].weightKg, 76.2);
    assert.equal(listData.checkins[0].movingAvg7dKg, 76.2);

    // Download sem auth deve retornar 401
    const unauthImg = await fetch(`${baseUrl}${created.url}`);
    assert.equal(unauthImg.status, 401);

    // Download autenticado descriptografa e devolve bytes idênticos ao PNG original
    const imgRes = await fetch(`${baseUrl}${created.url}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    assert.equal(imgRes.status, 200);
    assert.equal(imgRes.headers.get('content-type'), 'image/png');
    assert.match(imgRes.headers.get('cache-control') || '', /no-store/);
    assert.equal(imgRes.headers.get('x-content-type-options'), 'nosniff');
    const downloaded = Buffer.from(await imgRes.arrayBuffer());
    assert.deepEqual(downloaded, TINY_PNG_BUFFER);

    // Atualiza observação e exclui confirmando remoção do arquivo .enc do disco
    const patchRes = await fetch(`${baseUrl}/api/profile/checkins/photos/${created.id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({ notes: 'Semana 1 revisada' }),
    });
    assert.equal(patchRes.status, 200);

    const delRes = await fetch(`${baseUrl}/api/profile/checkins/photos/${created.id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    assert.equal(delRes.status, 200);
    assert.equal(fs.existsSync(encPath), false, 'Arquivo .enc deve ser apagado do disco');
  });
});
