import type { AuthLoginInput, AuthSetupInput } from '@meu-espaco/shared';
import {
  BookOpen,
  CalendarDays,
  Dumbbell,
  Moon,
  Scale,
  Server,
  Sun,
  Utensils,
} from 'lucide-react';
import { KNOWLEDGE_ARTICLE_COUNT } from '../../data/knowledge/types';
import { LoginForm } from './LoginForm';
import { SetupAccountForm } from './SetupAccountForm';

export interface AuthScreenProps {
  mode: 'setup' | 'login';
  theme: 'light' | 'dark';
  appVersion: string;
  submitting: boolean;
  error: string | null;
  accessTtlDays: number;
  refreshTtlDays: number;
  onToggleTheme: () => void;
  onSetup: (payload: AuthSetupInput) => Promise<boolean>;
  onLogin: (payload: AuthLoginInput) => Promise<boolean>;
  onClearError: () => void;
}

const HIGHLIGHTS = [
  {
    icon: CalendarDays,
    title: 'Calendário & Rotinas',
    description: 'Templates de dia, comparação lado a lado e semana unificada.',
  },
  {
    icon: Dumbbell,
    title: 'Treinos & Sinergias',
    description: 'Volume fracionado, 9 tipos de série e Camadas de Volume.',
  },
  {
    icon: Utensils,
    title: 'Dieta offline (TACO)',
    description: 'Busca instantânea na Tabela TACO, equivalentes e Timeline.',
  },
  {
    icon: Scale,
    title: 'Perfil & Peso',
    description: 'Mifflin-St Jeor e gráfico com média móvel de 7 dias.',
  },
  {
    icon: BookOpen,
    title: `Biblioteca (${KNOWLEDGE_ARTICLE_COUNT} guias)`,
    description: 'Tour inicial do app, tutoriais ilustrados e guias técnicos.',
  },
] as const;

/**
 * Tela de boas-vindas (criação de conta inicial) e login local do Meu Espaço,
 * responsiva para desktop e celular com alternância de tema claro/escuro.
 */
export function AuthScreen({
  mode,
  theme,
  appVersion,
  submitting,
  error,
  accessTtlDays,
  refreshTtlDays,
  onToggleTheme,
  onSetup,
  onLogin,
  onClearError,
}: AuthScreenProps) {
  const isSetup = mode === 'setup';

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--bg)] text-[var(--text)]">
      {/* Header minimalista */}
      <header className="flex h-16 shrink-0 items-center justify-between px-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-white shadow-xs">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-base font-bold tracking-tight text-[var(--text)]">
              Meu Espaço
            </span>
            <span className="rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--text-muted)]">
              v{appVersion}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          title="Alternar tema claro/escuro"
          aria-label="Alternar tema"
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>
      </header>

      {/* Conteúdo central */}
      <main className="flex flex-1 items-center justify-center px-4 py-6 sm:px-6 sm:py-10">
        {isSetup ? (
          <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-12 lg:items-center">
            {/* Painel de boas-vindas */}
            <section className="space-y-5 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-bold text-[var(--primary)]">
                <Server className="h-3.5 w-3.5" />
                Instância self-hosted pronta para começar
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-[var(--text)] sm:text-4xl">
                  Bem-vindo ao seu Meu Espaço
                </h1>
                <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  Seu hub pessoal 100% local para organizar rotinas, treinos, dieta e evolução corporal
                  no seu próprio servidor — sem serviços externos nem nuvem obrigatória.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
                  <div
                    key={title}
                    className="flex items-start gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5"
                  >
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--primary-soft)] text-[var(--primary)]">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-[var(--text)]">{title}</div>
                      <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Cartão de criação da conta inicial */}
            <section className="rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 shadow-lg sm:p-7 lg:col-span-5">
              <SetupAccountForm
                submitting={submitting}
                serverError={error}
                accessTtlDays={accessTtlDays}
                refreshTtlDays={refreshTtlDays}
                onSubmit={onSetup}
                onClearError={onClearError}
              />
            </section>
          </div>
        ) : (
          <section className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 shadow-lg sm:p-8">
            <LoginForm
              submitting={submitting}
              serverError={error}
              accessTtlDays={accessTtlDays}
              refreshTtlDays={refreshTtlDays}
              onSubmit={onLogin}
              onClearError={onClearError}
            />
          </section>
        )}
      </main>
    </div>
  );
}
