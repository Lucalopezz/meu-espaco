import fs from 'node:fs';
import path from 'node:path';

const SEMVER_REGEX = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
const GITHUB_CACHE_TTL_MS = 60 * 60 * 1000;
const GITHUB_ERROR_CACHE_TTL_MS = 5 * 60 * 1000;
const GITHUB_FETCH_TIMEOUT_MS = 3000;

export interface AppVersionInfo {
  version: string;
  localVersion: string;
  githubRelease: string | null;
  releaseUrl: string | null;
}

export interface ResolveVersionOptions {
  workspaceRoot: string;
  envVersion?: string;
  githubRepo?: string;
  disableGithubFetch?: boolean;
  fetchImpl?: typeof fetch;
}

interface GithubReleaseCacheEntry {
  repo: string;
  version: string | null;
  fetchedAt: number;
}

let githubReleaseCache: GithubReleaseCacheEntry | null = null;

/**
 * Normaliza uma string de versão (`v1.9.0` ou `1.9.0`) para o formato SemVer `X.Y.Z`,
 * retornando `null` caso não siga o padrão semântico.
 */
export function normalizeSemver(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const match = SEMVER_REGEX.exec(raw.trim());
  if (!match) return null;
  return `${match[1]}.${match[2]}.${match[3]}`;
}

/**
 * Compara duas versões SemVer (`X.Y.Z`), retornando > 0 se `a > b`, < 0 se `a < b` e 0 se iguais.
 */
export function compareSemver(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i += 1) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i];
  }
  return 0;
}

/**
 * Lê as tags locais do repositório (`.git/refs/tags` e `.git/packed-refs`) sem depender
 * do binário `git` e retorna a maior versão SemVer encontrada.
 */
export function readHighestGitTagVersion(workspaceRoot: string): string | null {
  const candidates: string[] = [];
  const tagsDir = path.join(workspaceRoot, '.git', 'refs', 'tags');

  try {
    if (fs.existsSync(tagsDir)) {
      for (const entry of fs.readdirSync(tagsDir)) {
        const normalized = normalizeSemver(entry);
        if (normalized) candidates.push(normalized);
      }
    }
  } catch {
    // Sem acesso a .git/refs/tags (ex.: build isolado sem pasta .git)
  }

  const packedRefs = path.join(workspaceRoot, '.git', 'packed-refs');
  try {
    if (fs.existsSync(packedRefs)) {
      const content = fs.readFileSync(packedRefs, 'utf8');
      for (const line of content.split(/\r?\n/)) {
        const match = line.match(/refs\/tags\/([^\s^]+)$/);
        if (match) {
          const normalized = normalizeSemver(match[1]);
          if (normalized) candidates.push(normalized);
        }
      }
    }
  } catch {
    // Ignora caso packed-refs não exista
  }

  if (candidates.length === 0) return null;
  return candidates.sort(compareSemver)[candidates.length - 1];
}

/**
 * Lê o campo `version` do `package.json` raiz do monorepo como fallback local.
 */
export function readPackageJsonVersion(workspaceRoot: string): string | null {
  try {
    const pkgPath = path.join(workspaceRoot, 'package.json');
    if (!fs.existsSync(pkgPath)) return null;
    const parsed = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as { version?: string };
    return normalizeSemver(parsed.version);
  } catch {
    return null;
  }
}

/**
 * Resolve a versão local do aplicativo priorizando `APP_VERSION` (quando definido) e,
 * nos demais casos, escolhendo a maior versão SemVer entre as tags locais do Git e o `package.json`.
 */
export function resolveLocalAppVersion(workspaceRoot: string, envVersion?: string): string {
  const fromEnv = normalizeSemver(envVersion);
  if (fromEnv) return fromEnv;

  const fromGit = readHighestGitTagVersion(workspaceRoot);
  const fromPkg = readPackageJsonVersion(workspaceRoot);

  if (fromGit && fromPkg) {
    return compareSemver(fromGit, fromPkg) >= 0 ? fromGit : fromPkg;
  }
  return fromGit ?? fromPkg ?? '1.0.0';
}

/**
 * Consulta a última release publicada no GitHub sem sofrer rate-limit da REST API,
 * lendo o cabeçalho `Location` do redirecionamento `/releases/latest` (com fallback
 * para `api.github.com`) e cache em memória.
 */
async function fetchLatestGithubRelease(
  githubRepo: string,
  fetchImpl: typeof fetch
): Promise<string | null> {
  const now = Date.now();
  if (githubReleaseCache && githubReleaseCache.repo === githubRepo) {
    const ttl = githubReleaseCache.version ? GITHUB_CACHE_TTL_MS : GITHUB_ERROR_CACHE_TTL_MS;
    if (now - githubReleaseCache.fetchedAt < ttl) {
      return githubReleaseCache.version;
    }
  }

  // 1. Tenta o redirect público `/releases/latest` (sem rate-limit de 60 req/h da API)
  try {
    const res = await fetchImpl(`https://github.com/${githubRepo}/releases/latest`, {
      method: 'HEAD',
      redirect: 'manual',
      headers: { 'User-Agent': 'meu-espaco-server' },
      signal: AbortSignal.timeout(GITHUB_FETCH_TIMEOUT_MS),
    });
    const location = res.headers.get('location') || res.url || '';
    const tagMatch = location.match(/\/releases\/tag\/([^/?#]+)/);
    const normalized = normalizeSemver(tagMatch?.[1]);
    if (normalized) {
      githubReleaseCache = { repo: githubRepo, version: normalized, fetchedAt: now };
      return normalized;
    }
  } catch {
    // Segue para fallback na API REST
  }

  // 2. Fallback: API REST oficial do GitHub
  try {
    const res = await fetchImpl(`https://api.github.com/repos/${githubRepo}/releases/latest`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'meu-espaco-server',
      },
      signal: AbortSignal.timeout(GITHUB_FETCH_TIMEOUT_MS),
    });
    if (!res.ok) {
      githubReleaseCache = { repo: githubRepo, version: null, fetchedAt: now };
      return null;
    }
    const payload = (await res.json()) as { tag_name?: string };
    const normalized = normalizeSemver(payload.tag_name);
    githubReleaseCache = { repo: githubRepo, version: normalized, fetchedAt: now };
    return normalized;
  } catch {
    githubReleaseCache = { repo: githubRepo, version: null, fetchedAt: now };
    return null;
  }
}

/**
 * Limpa o cache em memória da consulta de release do GitHub (útil em testes unitários).
 */
export function resetGithubReleaseCache(): void {
  githubReleaseCache = null;
}

/**
 * Resolve a versão oficial exibida na API (`/api/health`) e no cabeçalho da interface,
 * sincronizando com a última release publicada no GitHub e fazendo fallback seguro
 * para a versão local (tags Git / `package.json`) em ambiente offline.
 */
export async function resolveAppVersionInfo({
  workspaceRoot,
  envVersion,
  githubRepo = '',
  disableGithubFetch = false,
  fetchImpl = fetch,
}: ResolveVersionOptions): Promise<AppVersionInfo> {
  const localVersion = resolveLocalAppVersion(workspaceRoot, envVersion);
  const repo = githubRepo.trim();

  const shouldCheckGithub =
    Boolean(repo) &&
    !disableGithubFetch &&
    process.env.NODE_ENV !== 'test' &&
    process.env.DISABLE_GITHUB_VERSION_CHECK !== '1';

  const githubRelease = shouldCheckGithub
    ? await fetchLatestGithubRelease(repo, fetchImpl)
    : null;

  const version =
    githubRelease && compareSemver(githubRelease, localVersion) >= 0
      ? githubRelease
      : localVersion;

  const releaseUrl = repo ? `https://github.com/${repo}/releases/tag/v${version}` : null;

  return {
    version,
    localVersion,
    githubRelease,
    releaseUrl,
  };
}
