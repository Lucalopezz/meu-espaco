import assert from 'node:assert/strict';
import type { AddressInfo } from 'node:net';
import { after, before, describe, it } from 'node:test';
import { createApp, type AppInstance } from '../app.js';
import { loadConfig } from '../config.js';
import {
  estimateMarkdownReadingMinutes,
  normalizeNoteTags,
  slugifyNoteTitle,
} from '../utils/notes.js';

describe('User Markdown Notes API & helpers', () => {
  let app: AppInstance;
  let baseUrl: string;
  let accessToken: string;

  before(async () => {
    app = createApp(
      loadConfig({
        port: 0,
        host: '127.0.0.1',
        dbPath: ':memory:',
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
        name: 'Usuário Notas',
        email: 'notas@meu-espaco.local',
        password: 'senha-notas-teste',
      }),
    });
    const setupBody = (await setupRes.json()) as { accessToken: string };
    accessToken = setupBody.accessToken;
  });

  after(async () => {
    await app.close();
  });

  it('normaliza slug, tags e calcula tempo de leitura de Markdown', () => {
    assert.equal(slugifyNoteTitle('Protocolo de Mobilidade — Ombros & Quadril!'), 'protocolo-de-mobilidade-ombros-quadril');
    assert.equal(slugifyNoteTitle('   '), 'nota');
    assert.deepEqual(normalizeNoteTags([' Treino ', 'treino', 'Mobilidade', '']), ['Treino', 'Mobilidade']);
    assert.equal(estimateMarkdownReadingMinutes(''), 1);
    assert.equal(estimateMarkdownReadingMinutes('palavra '.repeat(450)), 3);
  });

  it('protege /api/notes e executa CRUD completo com slugs únicos e ordenação por fixadas', async () => {
    const unauth = await fetch(`${baseUrl}/api/notes`);
    assert.equal(unauth.status, 401);

    const authHeaders = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    };

    // Cria primeira nota
    const res1 = await fetch(`${baseUrl}/api/notes`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        title: 'Protocolo de Aquecimento',
        subtitle: 'Rotina antes do Upper',
        tags: ['Treino', 'treino', 'Mobilidade'],
        contentMd: '# Aquecimento\n\n- 2x rotação externa\n- [x] Séries de aproximação',
        pinned: false,
      }),
    });
    assert.equal(res1.status, 201);
    const note1 = (await res1.json()) as {
      id: string;
      slug: string;
      tags: string[];
      pinned: boolean;
      readingMinutes: number;
    };
    assert.equal(note1.slug, 'protocolo-de-aquecimento');
    assert.deepEqual(note1.tags, ['Treino', 'Mobilidade']);
    assert.equal(note1.pinned, false);
    assert.equal(note1.readingMinutes, 1);

    // Segunda nota com mesmo título recebe sufixo único -2 e pinned=true vem primeiro
    const res2 = await fetch(`${baseUrl}/api/notes`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        title: 'Protocolo de Aquecimento',
        contentMd: '## Versão Lower\n\nAgachamento livre com barra vazia.',
        pinned: true,
      }),
    });
    assert.equal(res2.status, 201);
    const note2 = (await res2.json()) as { id: string; slug: string; pinned: boolean };
    assert.equal(note2.slug, 'protocolo-de-aquecimento-2');
    assert.equal(note2.pinned, true);

    const listRes = await fetch(`${baseUrl}/api/notes`, { headers: authHeaders });
    assert.equal(listRes.status, 200);
    const listed = (await listRes.json()) as Array<{ id: string }>;
    assert.equal(listed.length, 2);
    assert.equal(listed[0].id, note2.id, 'Nota fixada deve aparecer primeiro');

    // Atualiza título e conteúdo
    const patchRes = await fetch(`${baseUrl}/api/notes/${note1.id}`, {
      method: 'PATCH',
      headers: authHeaders,
      body: JSON.stringify({
        title: 'Checklist de Deload',
        contentMd: 'Reduzir 40% do volume por 1 semana.',
        pinned: true,
      }),
    });
    assert.equal(patchRes.status, 200);
    const updated = (await patchRes.json()) as { slug: string; title: string; pinned: boolean };
    assert.equal(updated.slug, 'checklist-de-deload');
    assert.equal(updated.title, 'Checklist de Deload');
    assert.equal(updated.pinned, true);

    // Exclui nota
    const delRes = await fetch(`${baseUrl}/api/notes/${note2.id}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    assert.equal(delRes.status, 200);

    const getMissing = await fetch(`${baseUrl}/api/notes/${note2.id}`, { headers: authHeaders });
    assert.equal(getMissing.status, 404);
  });
});
