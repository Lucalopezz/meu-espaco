import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// apps/server/dist (or apps/server/src) -> workspace root is 3 levels up
const SERVER_ROOT = path.resolve(__dirname, '..');
const WORKSPACE_ROOT = path.resolve(SERVER_ROOT, '..', '..');

export interface AppConfig {
  port: number;
  host: string;
  workspaceRoot: string;
  dataDir: string;
  mediaDir: string;
  dbPath: string;
  backupDir: string;
  legacyJsonPath: string;
  exampleJsonPath: string;
  tacoDataPath: string;
  webDistDir: string;
  aiReadToken: string;
  appVersion: string;
  githubRepo: string;
  authSecret: string;
  authAccessTtlSeconds: number;
  authRefreshTtlSeconds: number;
  mediaEncryptionKey: string;
  backupIncludeMedia: boolean;
}

const DEFAULT_AUTH_ACCESS_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 dias
const DEFAULT_AUTH_REFRESH_TTL_SECONDS = 180 * 24 * 60 * 60; // 180 dias

/**
 * Faz parse seguro de um inteiro positivo vindo de variável de ambiente,
 * retornando o valor padrão quando ausente ou inválido.
 */
function parsePositiveIntEnv(raw: string | undefined, fallback: number): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : fallback;
}

/**
 * Faz parse de uma flag booleana de variável de ambiente (`true`, `1`, `yes`).
 */
function parseBooleanEnv(raw: string | undefined, fallback = false): boolean {
  if (!raw) return fallback;
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'true' || normalized === '1' || normalized === 'yes') return true;
  if (normalized === 'false' || normalized === '0' || normalized === 'no') return false;
  return fallback;
}

/**
 * Carrega a configuração da aplicação combinando variáveis de ambiente,
 * caminhos padrão do workspace e eventuais sobrescritas (útil em testes).
 */
export function loadConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  const dataDir = overrides.dataDir ?? path.resolve(process.env.DATA_DIR || path.join(WORKSPACE_ROOT, 'data'));
  const mediaDir =
    overrides.mediaDir ??
    path.resolve(process.env.MEDIA_DIR || path.join(dataDir, 'media', 'checkins'));
  return {
    port: overrides.port ?? Number(process.env.PORT || 8095),
    host: overrides.host ?? (process.env.HOST || '0.0.0.0'),
    workspaceRoot: overrides.workspaceRoot ?? WORKSPACE_ROOT,
    dataDir,
    mediaDir,
    dbPath: overrides.dbPath ?? path.join(dataDir, 'meu-espaco.db'),
    backupDir: overrides.backupDir ?? path.join(dataDir, 'backups'),
    legacyJsonPath: overrides.legacyJsonPath ?? path.join(dataDir, 'routines.json'),
    exampleJsonPath: overrides.exampleJsonPath ?? path.join(WORKSPACE_ROOT, 'data', 'routines.example.json'),
    tacoDataPath: overrides.tacoDataPath ?? path.join(SERVER_ROOT, 'data', 'taco.json'),
    webDistDir: overrides.webDistDir ?? path.join(WORKSPACE_ROOT, 'apps', 'web', 'dist'),
    aiReadToken: overrides.aiReadToken ?? (process.env.AI_READ_TOKEN?.trim() || ''),
    appVersion: overrides.appVersion ?? (process.env.APP_VERSION?.trim() || ''),
    githubRepo: overrides.githubRepo ?? (process.env.GITHUB_REPO?.trim() || 'Lucalopezz/meu-espaco'),
    authSecret: overrides.authSecret ?? (process.env.AUTH_SECRET?.trim() || ''),
    authAccessTtlSeconds:
      overrides.authAccessTtlSeconds ??
      parsePositiveIntEnv(process.env.AUTH_ACCESS_TTL_SECONDS, DEFAULT_AUTH_ACCESS_TTL_SECONDS),
    authRefreshTtlSeconds:
      overrides.authRefreshTtlSeconds ??
      parsePositiveIntEnv(process.env.AUTH_REFRESH_TTL_SECONDS, DEFAULT_AUTH_REFRESH_TTL_SECONDS),
    mediaEncryptionKey: overrides.mediaEncryptionKey ?? (process.env.MEDIA_ENCRYPTION_KEY?.trim() || ''),
    backupIncludeMedia:
      overrides.backupIncludeMedia ?? parseBooleanEnv(process.env.BACKUP_INCLUDE_MEDIA, false),
  };
}
