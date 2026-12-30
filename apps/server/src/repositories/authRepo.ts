import type { AuthUser } from '@meu-espaco/shared';
import type { Db } from '../db/index.js';
import { withTransaction } from '../db/index.js';
import { generateOpaqueToken } from '../utils/authCrypto.js';

const AUTH_SECRET_META_KEY = 'auth_token_secret';

export interface AuthUserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSessionRecord {
  id: string;
  userId: string;
  refreshTokenHash: string;
  userAgent: string;
  createdAt: string;
  lastUsedAt: string;
  expiresAt: string;
  revokedAt: string | null;
}

export interface CreateAuthUserRepoInput {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  onboardingCompleted: boolean;
  now: string;
}

export interface UpsertLocalOwnerRepoInput {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  onboardingCompleted: boolean;
  now: string;
}

export interface CreateAuthSessionRepoInput {
  id: string;
  userId: string;
  refreshTokenHash: string;
  userAgent: string;
  now: string;
  expiresAt: string;
}

export interface RotateAuthSessionRepoInput {
  sessionId: string;
  refreshTokenHash: string;
  userAgent: string;
  now: string;
  expiresAt: string;
}

interface RawAuthUserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  onboarding_completed: number;
  created_at: string;
  updated_at: string;
}

interface RawAuthSessionRow {
  id: string;
  user_id: string;
  refresh_token_hash: string;
  user_agent: string;
  created_at: string;
  last_used_at: string;
  expires_at: string;
  revoked_at: string | null;
}

/**
 * Converte uma linha crua de `auth_users` no registro tipado do repositório.
 */
function mapUserRow(row: RawAuthUserRow): AuthUserRecord {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    onboardingCompleted: Boolean(row.onboarding_completed),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Converte uma linha crua de `auth_sessions` no registro tipado do repositório.
 */
function mapSessionRow(row: RawAuthSessionRow): AuthSessionRecord {
  return {
    id: row.id,
    userId: row.user_id,
    refreshTokenHash: row.refresh_token_hash,
    userAgent: row.user_agent,
    createdAt: row.created_at,
    lastUsedAt: row.last_used_at,
    expiresAt: row.expires_at,
    revokedAt: row.revoked_at,
  };
}

/**
 * Projeta um registro completo de usuário no DTO público sem expor o hash da senha.
 */
export function toPublicAuthUser(record: AuthUserRecord): AuthUser {
  return {
    id: record.id,
    name: record.name,
    email: record.email,
    onboardingCompleted: record.onboardingCompleted,
    createdAt: record.createdAt,
  };
}

export class AuthRepository {
  constructor(private readonly db: Db) {}

  /**
   * Obtém o segredo HMAC usado para assinar access tokens. Quando não houver variável
   * de ambiente `AUTH_SECRET`, gera um segredo criptográfico único e o persiste em
   * `app_meta` para manter sessões válidas após reinicializações do container.
   */
  getOrCreateTokenSecret(envSecret?: string): string {
    const trimmed = envSecret?.trim();
    if (trimmed) return trimmed;

    const existing = this.db
      .prepare('SELECT value FROM app_meta WHERE key = ?')
      .get(AUTH_SECRET_META_KEY) as { value: string } | undefined;
    if (existing?.value) return existing.value;

    const generated = generateOpaqueToken(32);
    this.db
      .prepare('INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, ?)')
      .run(AUTH_SECRET_META_KEY, generated);

    const stored = this.db
      .prepare('SELECT value FROM app_meta WHERE key = ?')
      .get(AUTH_SECRET_META_KEY) as { value: string } | undefined;
    return stored?.value ?? generated;
  }

  countUsers(): number {
    const row = this.db.prepare('SELECT COUNT(*) as total FROM auth_users').get() as {
      total: number;
    };
    return Number(row?.total ?? 0);
  }

  findUserById(id: string): AuthUserRecord | null {
    const row = this.db.prepare('SELECT * FROM auth_users WHERE id = ?').get(id) as
      | RawAuthUserRow
      | undefined;
    return row ? mapUserRow(row) : null;
  }

  findUserByEmail(email: string): AuthUserRecord | null {
    const row = this.db.prepare('SELECT * FROM auth_users WHERE email = ?').get(email) as
      | RawAuthUserRow
      | undefined;
    return row ? mapUserRow(row) : null;
  }

  findFirstUser(): AuthUserRecord | null {
    const row = this.db
      .prepare('SELECT * FROM auth_users ORDER BY created_at ASC, id ASC LIMIT 1')
      .get() as RawAuthUserRow | undefined;
    return row ? mapUserRow(row) : null;
  }

  /**
   * Cria o usuário inicial e preenche automaticamente o nome em `user_profile`
   * quando esse campo ainda estiver vazio, mantendo consistência transacional.
   */
  createUser(input: CreateAuthUserRepoInput): AuthUserRecord {
    withTransaction(this.db, () => {
      this.db
        .prepare(
          `INSERT INTO auth_users (id, name, email, password_hash, onboarding_completed, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          input.id,
          input.name,
          input.email,
          input.passwordHash,
          input.onboardingCompleted ? 1 : 0,
          input.now,
          input.now
        );

      // Sincroniza o nome do perfil corporal somente se ainda não estiver preenchido
      this.db
        .prepare(
          `UPDATE user_profile
           SET name = ?, updated_at = ?
           WHERE id = 1 AND TRIM(name) = ''`
        )
        .run(input.name, input.now);
    });

    const created = this.findUserById(input.id);
    if (!created) throw new Error('Falha ao criar conta local.');
    return created;
  }

  /**
   * Cria ou atualiza a conta local proprietária da instância (usado pelo CLI
   * de bootstrap local) e revoga sessões antigas quando a conta já existia.
   */
  upsertOwnerUser(input: UpsertLocalOwnerRepoInput): AuthUserRecord {
    const existing = this.findFirstUser();
    if (!existing) {
      return this.createUser(input);
    }

    withTransaction(this.db, () => {
      this.db
        .prepare(
          `UPDATE auth_users
           SET name = ?, email = ?, password_hash = ?, onboarding_completed = ?, updated_at = ?
           WHERE id = ?`
        )
        .run(
          input.name,
          input.email,
          input.passwordHash,
          input.onboardingCompleted ? 1 : 0,
          input.now,
          existing.id
        );

      this.db
        .prepare(
          `UPDATE auth_sessions
           SET revoked_at = ?
           WHERE user_id = ? AND revoked_at IS NULL`
        )
        .run(input.now, existing.id);

      this.db
        .prepare(
          `UPDATE user_profile
           SET name = ?, updated_at = ?
           WHERE id = 1 AND TRIM(name) = ''`
        )
        .run(input.name, input.now);
    });

    const updated = this.findUserById(existing.id);
    if (!updated) throw new Error('Falha ao atualizar conta local.');
    return updated;
  }

  markOnboardingCompleted(userId: string, updatedAt: string): AuthUserRecord | null {
    this.db
      .prepare(
        `UPDATE auth_users
         SET onboarding_completed = 1, updated_at = ?
         WHERE id = ?`
      )
      .run(updatedAt, userId);
    return this.findUserById(userId);
  }

  createSession(input: CreateAuthSessionRepoInput): AuthSessionRecord {
    this.db
      .prepare(
        `INSERT INTO auth_sessions
         (id, user_id, refresh_token_hash, user_agent, created_at, last_used_at, expires_at, revoked_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NULL)`
      )
      .run(
        input.id,
        input.userId,
        input.refreshTokenHash,
        input.userAgent,
        input.now,
        input.now,
        input.expiresAt
      );
    const created = this.findSessionById(input.id);
    if (!created) throw new Error('Falha ao criar sessão.');
    return created;
  }

  findSessionById(sessionId: string): AuthSessionRecord | null {
    const row = this.db.prepare('SELECT * FROM auth_sessions WHERE id = ?').get(sessionId) as
      | RawAuthSessionRow
      | undefined;
    return row ? mapSessionRow(row) : null;
  }

  findSessionByRefreshHash(refreshTokenHash: string): AuthSessionRecord | null {
    const row = this.db
      .prepare('SELECT * FROM auth_sessions WHERE refresh_token_hash = ?')
      .get(refreshTokenHash) as RawAuthSessionRow | undefined;
    return row ? mapSessionRow(row) : null;
  }

  /**
   * Rotaciona o hash do refresh token e estende a janela deslizante de expiração
   * da sessão ativa sem criar linhas órfãs no banco.
   */
  rotateSession(input: RotateAuthSessionRepoInput): AuthSessionRecord | null {
    const info = this.db
      .prepare(
        `UPDATE auth_sessions
         SET refresh_token_hash = ?, user_agent = ?, last_used_at = ?, expires_at = ?
         WHERE id = ? AND revoked_at IS NULL`
      )
      .run(
        input.refreshTokenHash,
        input.userAgent,
        input.now,
        input.expiresAt,
        input.sessionId
      );
    if (Number(info.changes) === 0) return null;
    return this.findSessionById(input.sessionId);
  }

  revokeSessionById(sessionId: string, revokedAt: string): void {
    this.db
      .prepare(
        `UPDATE auth_sessions
         SET revoked_at = ?
         WHERE id = ? AND revoked_at IS NULL`
      )
      .run(revokedAt, sessionId);
  }

  revokeSessionByRefreshHash(refreshTokenHash: string, revokedAt: string): void {
    this.db
      .prepare(
        `UPDATE auth_sessions
         SET revoked_at = ?
         WHERE refresh_token_hash = ? AND revoked_at IS NULL`
      )
      .run(revokedAt, refreshTokenHash);
  }

  pruneExpiredSessions(nowIso: string): void {
    this.db
      .prepare('DELETE FROM auth_sessions WHERE expires_at <= ? OR revoked_at IS NOT NULL')
      .run(nowIso);
  }
}
