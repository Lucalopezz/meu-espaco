import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, it } from 'node:test';
import {
  compareSemver,
  normalizeSemver,
  readHighestGitTagVersion,
  resetGithubReleaseCache,
  resolveAppVersionInfo,
  resolveLocalAppVersion,
} from '../../utils/version.js';

describe('Unit — Resolução de versão sincronizada com GitHub Releases', () => {
  afterEach(() => {
    resetGithubReleaseCache();
  });

  it('normaliza e compara versões SemVer corretamente', () => {
    assert.equal(normalizeSemver('v1.9.0'), '1.9.0');
    assert.equal(normalizeSemver(' 1.12.3 '), '1.12.3');
    assert.equal(normalizeSemver('invalid'), null);
    assert.ok(compareSemver('1.10.0', '1.9.9') > 0);
    assert.ok(compareSemver('2.0.0', '1.99.99') > 0);
    assert.equal(compareSemver('1.9.0', '1.9.0'), 0);
  });

  it('lê a maior tag SemVer de .git/refs/tags e .git/packed-refs e combina com package.json', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'meu-espaco-ver-'));
    try {
      fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({ version: '1.8.0' }));
      fs.mkdirSync(path.join(tmp, '.git', 'refs', 'tags'), { recursive: true });
      fs.writeFileSync(path.join(tmp, '.git', 'refs', 'tags', 'v1.9.0'), 'abc123\n');
      fs.writeFileSync(
        path.join(tmp, '.git', 'packed-refs'),
        'deadbeef refs/tags/v1.10.2\n12345678 refs/tags/not-semver\n'
      );

      assert.equal(readHighestGitTagVersion(tmp), '1.10.2');
      assert.equal(resolveLocalAppVersion(tmp), '1.10.2');
      assert.equal(resolveLocalAppVersion(tmp, 'v2.1.0'), '2.1.0');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('sincroniza com GitHub Releases quando disponível e faz fallback offline com segurança', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'meu-espaco-ver-gh-'));
    const prevNodeEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'production';
    try {
      fs.writeFileSync(path.join(tmp, 'package.json'), JSON.stringify({ version: '1.9.0' }));

      const mockFetch = (async (url: string | URL) => {
        if (String(url).includes('github.com/Lucalopezz/meu-espaco/releases/latest')) {
          return new Response(null, {
            status: 302,
            headers: {
              location: 'https://github.com/Lucalopezz/meu-espaco/releases/tag/v1.11.0',
            },
          });
        }
        return new Response(JSON.stringify({ tag_name: 'v1.11.0' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }) as unknown as typeof fetch;

      const info = await resolveAppVersionInfo({
        workspaceRoot: tmp,
        githubRepo: 'Lucalopezz/meu-espaco',
        fetchImpl: mockFetch,
      });

      assert.equal(info.version, '1.11.0');
      assert.equal(info.localVersion, '1.9.0');
      assert.equal(info.githubRelease, '1.11.0');
      assert.equal(info.releaseUrl, 'https://github.com/Lucalopezz/meu-espaco/releases/tag/v1.11.0');

      resetGithubReleaseCache();
      const failingFetch = (async () => {
        throw new Error('offline');
      }) as unknown as typeof fetch;

      const offlineInfo = await resolveAppVersionInfo({
        workspaceRoot: tmp,
        githubRepo: 'Lucalopezz/meu-espaco',
        fetchImpl: failingFetch,
      });

      assert.equal(offlineInfo.version, '1.9.0');
      assert.equal(offlineInfo.githubRelease, null);
    } finally {
      process.env.NODE_ENV = prevNodeEnv;
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });
});
