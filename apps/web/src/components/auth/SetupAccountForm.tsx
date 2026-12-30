import { EMAIL_STRUCTURE_REGEX, type AuthSetupInput } from '@meu-espaco/shared';
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, User } from 'lucide-react';
import { type FormEvent, useState } from 'react';

export interface SetupAccountFormProps {
  submitting: boolean;
  serverError: string | null;
  accessTtlDays: number;
  refreshTtlDays: number;
  onSubmit: (payload: AuthSetupInput) => Promise<boolean>;
  onClearError: () => void;
}

/**
 * Formulário de criação da conta inicial local exibido no primeiro acesso
 * a uma instância recém-instalada do Meu Espaço.
 */
export function SetupAccountForm({
  submitting,
  serverError,
  accessTtlDays,
  refreshTtlDays,
  onSubmit,
  onClearError,
}: SetupAccountFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const displayedError = localError ?? serverError;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    onClearError();

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setLocalError('Informe seu nome (mínimo de 2 caracteres).');
      return;
    }
    if (!EMAIL_STRUCTURE_REGEX.test(trimmedEmail)) {
      setLocalError('Informe um e-mail com estrutura válida (ex.: voce@meu-espaco.local).');
      return;
    }
    if (password.length < 6) {
      setLocalError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('As senhas informadas não conferem.');
      return;
    }

    await onSubmit({
      name: trimmedName,
      email: trimmedEmail,
      password,
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-[var(--text)]">
          Criar conta local
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Configure o acesso do proprietário desta instância. Tudo fica salvo apenas no seu banco SQLite local.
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
        <label htmlFor="setup-name" className="block text-xs font-semibold text-[var(--text-secondary)]">
          Seu nome
        </label>
        <div className="relative">
          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            id="setup-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome"
            disabled={submitting}
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-10 pr-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none disabled:opacity-60"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="setup-email" className="block text-xs font-semibold text-[var(--text-secondary)]">
          E-mail de acesso
        </label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            id="setup-email"
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@meu-espaco.local"
            disabled={submitting}
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-10 pr-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none disabled:opacity-60"
          />
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          Validamos apenas o formato do e-mail — nenhum e-mail externo é enviado.
        </p>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="setup-password" className="block text-xs font-semibold text-[var(--text-secondary)]">
          Senha
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            id="setup-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo de 6 caracteres"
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

      <div className="space-y-1.5">
        <label
          htmlFor="setup-confirm-password"
          className="block text-xs font-semibold text-[var(--text-secondary)]"
        >
          Confirmar senha
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            id="setup-confirm-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repita a senha"
            disabled={submitting}
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] pl-10 pr-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none disabled:opacity-60"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--primary-hover)] disabled:opacity-60 cursor-pointer"
      >
        <span>{submitting ? 'Criando conta...' : 'Criar conta e iniciar tour'}</span>
        <ArrowRight className="h-4 w-4" />
      </button>

      <div className="flex items-start gap-2 rounded-xl bg-[var(--bg-subtle)] px-3 py-2.5 text-xs text-[var(--text-secondary)]">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
        <span>
          Sessão local de longa duração ({accessTtlDays} dias de login ativo com renovação automática por até{' '}
          {refreshTtlDays} dias). Após criar a conta, você será levado ao tour inicial pelo sistema.
        </span>
      </div>
    </form>
  );
}
