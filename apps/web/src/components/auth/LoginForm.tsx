import { EMAIL_STRUCTURE_REGEX, type AuthLoginInput } from '@meu-espaco/shared';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react';
import { type FormEvent, useState } from 'react';

export interface LoginFormProps {
  submitting: boolean;
  serverError: string | null;
  accessTtlDays: number;
  refreshTtlDays: number;
  onSubmit: (payload: AuthLoginInput) => Promise<boolean>;
  onClearError: () => void;
}

/**
 * Formulário de login local por e-mail e senha para instâncias já configuradas.
 */
export function LoginForm({
  submitting,
  serverError,
  accessTtlDays,
  refreshTtlDays,
  onSubmit,
  onClearError,
}: LoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const displayedError = localError ?? serverError;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError();

    const trimmedEmail = email.trim().toLowerCase();
    if (!EMAIL_STRUCTURE_REGEX.test(trimmedEmail)) {
      setLocalError('Informe um e-mail com estrutura válida (ex.: voce@meu-espaco.local).');
      return;
    }
    if (!password) {
      setLocalError('Informe sua senha.');
      return;
    }

    await onSubmit({
      email: trimmedEmail,
      password,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-[var(--text)]">
          Entrar no Meu Espaço
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Acesse sua rotina, treinos, dieta e histórico corporal armazenados localmente.
        </p>
      </div>

      {displayedError && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--danger)]"
        >
          {displayedError}
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="login-email" className="block text-xs font-semibold text-[var(--text-secondary)]">
          E-mail
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            id="login-email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@meu-espaco.local"
            disabled={submitting}
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-10 pr-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none disabled:opacity-60"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="login-password" className="block text-xs font-semibold text-[var(--text-secondary)]">
          Senha
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Sua senha"
            disabled={submitting}
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-10 pr-11 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--primary-hover)] disabled:opacity-60 cursor-pointer"
      >
        <span>{submitting ? 'Entrando...' : 'Entrar'}</span>
        <ArrowRight className="h-4 w-4" />
      </button>

      <div className="flex items-start gap-2 rounded-xl bg-[var(--bg-subtle)] px-3 py-2.5 text-xs text-[var(--text-secondary)]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
        <span>
          Você permanece conectado por {accessTtlDays} dias, com renovação transparente por até{' '}
          {refreshTtlDays} dias neste dispositivo.
        </span>
      </div>
    </form>
  );
}
