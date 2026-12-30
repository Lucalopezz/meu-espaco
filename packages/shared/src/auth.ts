import { z } from 'zod';

/**
 * Regex estrutural para validar formato sintático de e-mail local/self-hosted
 * sem exigir verificação externa nem provedor público.
 */
export const EMAIL_STRUCTURE_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Slug do artigo guia de tour inicial exibido automaticamente no primeiro login.
 */
export const ONBOARDING_TOUR_ARTICLE_SLUG = 'tour-pelo-sistema-meu-espaco';

export const AuthEmailSchema = z
  .string()
  .trim()
  .min(3, 'Informe um e-mail.')
  .max(160, 'E-mail muito longo.')
  .transform((value) => value.toLowerCase())
  .refine((value) => EMAIL_STRUCTURE_REGEX.test(value), {
    message: 'Informe um e-mail com estrutura válida (ex.: voce@meu-espaco.local).',
  });

export const AuthSetupInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Informe seu nome (mínimo de 2 caracteres).')
    .max(80, 'Nome muito longo (máximo de 80 caracteres).'),
  email: AuthEmailSchema,
  password: z
    .string()
    .min(6, 'A senha deve ter pelo menos 6 caracteres.')
    .max(128, 'A senha pode ter no máximo 128 caracteres.'),
});

export const AuthLoginInputSchema = z.object({
  email: AuthEmailSchema,
  password: z
    .string()
    .min(1, 'Informe sua senha.')
    .max(128, 'Senha muito longa.'),
});

export const AuthRefreshInputSchema = z.object({
  refreshToken: z.string().min(1).optional(),
});

export type AuthSetupInput = z.infer<typeof AuthSetupInputSchema>;
export type AuthLoginInput = z.infer<typeof AuthLoginInputSchema>;
export type AuthRefreshInput = z.infer<typeof AuthRefreshInputSchema>;

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  onboardingCompleted: boolean;
  createdAt: string;
}

export interface AuthStatusResponse {
  initialized: boolean;
  authenticated: boolean;
  canRefresh: boolean;
  user: AuthUser | null;
  needsOnboarding: boolean;
  accessTtlDays: number;
  refreshTtlDays: number;
}

export interface AuthSessionResponse {
  user: AuthUser;
  needsOnboarding: boolean;
  accessToken: string;
  refreshToken: string;
  accessExpiresAt: string;
  refreshExpiresAt: string;
}

export interface AuthLogoutResponse {
  ok: true;
}

export interface AuthOnboardingCompleteResponse {
  user: AuthUser;
  needsOnboarding: false;
}
