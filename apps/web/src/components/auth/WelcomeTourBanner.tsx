import { CalendarDays, Compass, SlidersHorizontal, X } from 'lucide-react';

export interface WelcomeTourBannerProps {
  userName: string;
  onGoToCalendar: () => void;
  onOpenProfile: () => void;
  onDismiss: () => void;
}

/**
 * Faixa de boas-vindas exibida no primeiro acesso logo acima do guia "Tour pelo sistema",
 * oferecendo atalhos rápidos para configurar o perfil ou ir diretamente ao Calendário.
 */
export function WelcomeTourBanner({
  userName,
  onGoToCalendar,
  onOpenProfile,
  onDismiss,
}: WelcomeTourBannerProps) {
  const firstName = userName.trim().split(/\s+/)[0] || 'por aqui';

  return (
    <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--primary)]/30 bg-[var(--primary-soft)]/70 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--primary)] text-white shadow-xs">
            <Compass className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[var(--text)]">
              Conta criada com sucesso — bem-vindo, {firstName}!
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
              Preparamos este tour rápido para você conhecer o Meu Espaço. Quando quiser, você pode
              voltar aqui em <strong>Perfil → Biblioteca & Teoria</strong>.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3 text-xs font-semibold text-[var(--text)] hover:bg-[var(--bg-hover)] cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--primary)]" />
            Configurar perfil
          </button>
          <button
            type="button"
            onClick={onGoToCalendar}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--primary)] px-3 text-xs font-semibold text-white hover:bg-[var(--primary-hover)] cursor-pointer"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            Ir para o Calendário
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Fechar aviso de boas-vindas"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text)] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
