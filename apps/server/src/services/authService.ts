import type {
  AuthLoginInput,
  AuthLogoutResponse,
  AuthOnboardingCompleteResponse,
  AuthSessionResponse,
  AuthSetupInput,
  AuthStatusResponse,
  AuthUser,
} from '@meu-espaco/shared';
import { conflict, notFound, unauthorized } from '../http/errors.js';
import { makeId } from '../http/utils.js';
import { toPublicAuthUser, type AuthRepository, type AuthUserRecord } from '../repositories/authRepo.js';
import {
  generateOpaqueToken,
  hashPassword,
  hashToken,
  normalizeEmail,
  signAccessToken,
  verifyAccessToken,
  verifyPassword,
} from '../utils/authCrypto.js';

export interface AuthServiceOptions {
  secret?: string;
  accessTtlSeconds: number;
  refreshTtlSeconds: number;
}

export interface AuthenticatedContext {
  user: AuthUser;
  sessionId: string;
}

export interface AuthStatusCheckInput {
  accessToken: string | null;
  refreshToken: string | null;
}

export interface BootstrapOwnerInput {
  name: string;
  email: string;
  password: string;
  onboardingCompleted?: boolean;
}

export class AuthService {
  private readonly tokenSecret: string;

  constructor(
    private readonly repo: AuthRepository,
    private readonly options: AuthServiceOptions
  ) {
    this.tokenSecret = this.repo.getOrCreateTokenSecret(options.secret);
  }

  getAccessTtlSeconds(): number {
    return this.options.accessTtlSeconds;
  }

  getRefreshTtlSeconds(): number {
    return this.options.refreshTtlSeconds;
  }

  /**
   * Consulta o estado atual da autenticação da instância (se já foi inicializada,
   * se o visitante está autenticado, se há refresh token válido para renovação
   * silenciosa e se o usuário ainda precisa passar pelo tour inicial).
   */
  getStatus(input: AuthStatusCheckInput): AuthStatusResponse {
    const initialized = this.repo.countUsers() > 0;
    const accessTtlDays = Math.max(1, Math.round(this.options.accessTtlSeconds / 86400));
    const refreshTtlDays = Math.max(1, Math.round(this.options.refreshTtlSeconds / 86400));

    if (!initialized) {
      return {
        initialized: false,
        authenticated: false,
        canRefresh: false,
        user: null,
        needsOnboarding: false,
        accessTtlDays,
        refreshTtlDays,
      };
    }

    const auth = this.authenticateAccessToken(input.accessToken);
    if (auth) {
      return {
        initialized: true,
        authenticated: true,
        canRefresh: true,
        user: auth.user,
        needsOnboarding: !auth.user.onboardingCompleted,
        accessTtlDays,
        refreshTtlDays,
      };
    }

    const canRefresh = this.hasValidRefreshToken(input.refreshToken);
    return {
      initialized: true,
      authenticated: false,
      canRefresh,
      user: null,
      needsOnboarding: false,
      accessTtlDays,
      refreshTtlDays,
    };
  }

  /**
   * Valida o access token assinado e confirma que a sessão referenciada permanece
   * ativa e não revogada no SQLite, garantindo efeito imediato em caso de logout.
   */
  authenticateAccessToken(accessToken: string | null): AuthenticatedContext | null {
    if (!accessToken) return null;
    const payload = verifyAccessToken(accessToken, this.tokenSecret);
    if (!payload) return null;

    const session = this.repo.findSessionById(payload.sid);
    if (!session || session.revokedAt || session.userId !== payload.sub) return null;
    if (Date.parse(session.expiresAt) <= Date.now()) return null;

    const userRecord = this.repo.findUserById(payload.sub);
    if (!userRecord) return null;

    return {
      user: toPublicAuthUser(userRecord),
      sessionId: session.id,
    };
  }

  /**
   * Cria a conta inicial da instância self-hosted (permitido apenas enquanto não
   * existir nenhum usuário cadastrado) e já inicia uma sessão de longa duração.
   */
  setupInitialAccount(input: AuthSetupInput, userAgent = ''): AuthSessionResponse {
    if (this.repo.countUsers() > 0) {
      throw conflict('A conta inicial já foi configurada nesta instância. Faça login para continuar.');
    }

    const now = new Date().toISOString();
    const userRecord = this.repo.createUser({
      id: makeId('usr'),
      name: input.name.trim(),
      email: normalizeEmail(input.email),
      passwordHash: hashPassword(input.password),
      onboardingCompleted: false,
      now,
    });

    return this.issueNewSession(userRecord, userAgent);
  }

  /**
   * Autentica o usuário local via e-mail e senha `scrypt`, emitindo um par de
   * tokens de acesso e renovação de longa duração.
   */
  login(input: AuthLoginInput, userAgent = ''): AuthSessionResponse {
    const email = normalizeEmail(input.email);
    const userRecord = this.repo.findUserByEmail(email);
    if (!userRecord || !verifyPassword(input.password, userRecord.passwordHash)) {
      throw unauthorized('E-mail ou senha inválidos.');
    }

    this.repo.pruneExpiredSessions(new Date().toISOString());
    return this.issueNewSession(userRecord, userAgent);
  }

  /**
   * Renova o access token utilizando o refresh token persistido no SQLite,
   * rotacionando o refresh token e estendendo a janela de expiração da sessão.
   */
  refresh(refreshToken: string | null, userAgent = ''): AuthSessionResponse {
    if (!refreshToken) {
      throw unauthorized('Sessão expirada. Faça login novamente.');
    }

    const session = this.repo.findSessionByRefreshHash(hashToken(refreshToken));
    if (!session || session.revokedAt || Date.parse(session.expiresAt) <= Date.now()) {
      throw unauthorized('Sessão expirada ou revogada. Faça login novamente.');
    }

    const userRecord = this.repo.findUserById(session.userId);
    if (!userRecord) {
      throw unauthorized('Conta não encontrada. Faça login novamente.');
    }

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const nextRefreshToken = generateOpaqueToken(48);
    const refreshExpiresAt = new Date(nowMs + this.options.refreshTtlSeconds * 1000).toISOString();

    const rotated = this.repo.rotateSession({
      sessionId: session.id,
      refreshTokenHash: hashToken(nextRefreshToken),
      userAgent: userAgent.slice(0, 240) || session.userAgent,
      now: nowIso,
      expiresAt: refreshExpiresAt,
    });
    if (!rotated) {
      throw unauthorized('Não foi possível renovar a sessão. Faça login novamente.');
    }

    return this.buildSessionResponse(userRecord, rotated.id, nextRefreshToken, nowMs, refreshExpiresAt);
  }

  /**
   * Revoga a sessão atual associada ao access token e/ou refresh token informado.
   */
  logout(accessToken: string | null, refreshToken: string | null): AuthLogoutResponse {
    const nowIso = new Date().toISOString();
    if (accessToken) {
      const payload = verifyAccessToken(accessToken, this.tokenSecret, 0);
      if (payload?.sid) {
        this.repo.revokeSessionById(payload.sid, nowIso);
      }
    }
    if (refreshToken) {
      this.repo.revokeSessionByRefreshHash(hashToken(refreshToken), nowIso);
    }
    return { ok: true };
  }

  /**
   * Marca o tour inicial (onboarding) como concluído para que próximos acessos
   * abram normalmente na aba principal do aplicativo.
   */
  completeOnboarding(userId: string): AuthOnboardingCompleteResponse {
    const updated = this.repo.markOnboardingCompleted(userId, new Date().toISOString());
    if (!updated) {
      throw notFound('Usuário não encontrado.');
    }
    return {
      user: toPublicAuthUser(updated),
      needsOnboarding: false,
    };
  }

  /**
   * Cria ou atualiza diretamente a conta local proprietária via CLI de bootstrap,
   * permitindo migrar um banco já existente sem expor credenciais no repositório.
   */
  bootstrapOwnerAccount(input: BootstrapOwnerInput): AuthUser {
    const now = new Date().toISOString();
    const record = this.repo.upsertOwnerUser({
      id: makeId('usr'),
      name: input.name.trim(),
      email: normalizeEmail(input.email),
      passwordHash: hashPassword(input.password),
      onboardingCompleted: input.onboardingCompleted ?? true,
      now,
    });
    return toPublicAuthUser(record);
  }

  /**
   * Verifica de forma somente-leitura se existe uma sessão ativa válida para o
   * refresh token fornecido (usado para indicar renovação silenciosa no frontend).
   */
  private hasValidRefreshToken(refreshToken: string | null): boolean {
    if (!refreshToken) return false;
    const session = this.repo.findSessionByRefreshHash(hashToken(refreshToken));
    if (!session || session.revokedAt) return false;
    return Date.parse(session.expiresAt) > Date.now();
  }

  /**
   * Cria uma nova sessão persistida no SQLite e gera o par inicial de access e refresh token.
   */
  private issueNewSession(userRecord: AuthUserRecord, userAgent: string): AuthSessionResponse {
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const sessionId = makeId('ses');
    const refreshToken = generateOpaqueToken(48);
    const refreshExpiresAt = new Date(nowMs + this.options.refreshTtlSeconds * 1000).toISOString();

    this.repo.createSession({
      id: sessionId,
      userId: userRecord.id,
      refreshTokenHash: hashToken(refreshToken),
      userAgent: userAgent.slice(0, 240),
      now: nowIso,
      expiresAt: refreshExpiresAt,
    });

    return this.buildSessionResponse(userRecord, sessionId, refreshToken, nowMs, refreshExpiresAt);
  }

  /**
   * Assina o access token e monta o payload padronizado de resposta de sessão.
   */
  private buildSessionResponse(
    userRecord: AuthUserRecord,
    sessionId: string,
    refreshToken: string,
    nowMs: number,
    refreshExpiresAt: string
  ): AuthSessionResponse {
    const iat = Math.floor(nowMs / 1000);
    const exp = iat + this.options.accessTtlSeconds;
    const accessToken = signAccessToken(
      {
        sub: userRecord.id,
        sid: sessionId,
        email: userRecord.email,
        name: userRecord.name,
        iat,
        exp,
      },
      this.tokenSecret
    );

    const user = toPublicAuthUser(userRecord);
    return {
      user,
      needsOnboarding: !user.onboardingCompleted,
      accessToken,
      refreshToken,
      accessExpiresAt: new Date(exp * 1000).toISOString(),
      refreshExpiresAt,
    };
  }
}
