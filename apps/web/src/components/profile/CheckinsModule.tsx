import type { BodyCheckinDay, CheckinPhoto } from '@meu-espaco/shared';
import {
  BookOpen,
  Camera,
  CloudOff,
  CloudUpload,
  Columns2,
  List,
  Plus,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { useBodyCheckins } from '../../hooks/useBodyCheckins';
import { CheckinComparePanel } from './CheckinComparePanel';
import { CheckinDayCard } from './CheckinDayCard';
import { CheckinPhotoLightbox } from './CheckinPhotoLightbox';
import { CheckinUploadModal } from './CheckinUploadModal';

export interface CheckinsModuleProps {
  syncTick?: number;
  onOpenWeightModal: () => void;
  onOpenCheckinsTutorial: () => void;
  onWeightCreated?: () => void;
}

/**
 * Página dedicada à Evolução Corporal & Check-ins físicos com fotos criptografadas
 * localmente (AES-256-GCM), vinculadas por data ao peso e com comparador Antes vs. Depois.
 */
export function CheckinsModule({
  syncTick = 0,
  onOpenWeightModal,
  onOpenCheckinsTutorial,
  onWeightCreated,
}: CheckinsModuleProps) {
  const checkins = useBodyCheckins(syncTick);
  const [viewMode, setViewMode] = useState<'timeline' | 'compare'>('timeline');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadInitialDate, setUploadInitialDate] = useState<string | null>(null);
  const [lightboxState, setLightboxState] = useState<{
    photo: CheckinPhoto;
    day: BodyCheckinDay;
  } | null>(null);

  const days = checkins.data?.checkins ?? [];

  const handleOpenUpload = (date: string | null = null) => {
    setUploadInitialDate(date);
    setUploadOpen(true);
  };

  return (
    <div className="h-full overflow-y-auto bg-[var(--bg)]">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-5 pb-10 sm:px-6 sm:py-7">
        {/* Cabeçalho principal */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-bold text-[var(--primary)]">
                <Camera className="h-3.5 w-3.5" />
                Evolução corporal · Check-ins privados
              </div>
              <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
                Check-ins físicos e comparador visual
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)]">
                Registre fotos opcionais de frente e costas vinculadas ao dia da pesagem para
                acompanhar sua composição corporal junto da média móvel de 7 dias.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenWeightModal}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs sm:text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
              >
                <Scale className="h-4 w-4 text-[var(--primary)]" />
                Ver gráfico de peso
              </button>

              <button
                type="button"
                onClick={onOpenCheckinsTutorial}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs sm:text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
              >
                <BookOpen className="h-4 w-4 text-emerald-500" />
                Guia de poses
              </button>

              <button
                type="button"
                onClick={() => handleOpenUpload(null)}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--primary-hover)] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                Novo check-in
              </button>
            </div>
          </div>

          {/* Barra de status de segurança + alternador de visão */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-light)] pt-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                <ShieldCheck className="h-4 w-4" />
                Armazenamento local criptografado (AES-256-GCM)
              </span>

              {checkins.data && (
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 font-medium text-[var(--text-secondary)]">
                  {checkins.data.backupIncludeMedia ? (
                    <>
                      <CloudUpload className="h-3.5 w-3.5 text-[var(--primary)]" />
                      Backup Drive (.enc): ativado
                    </>
                  ) : (
                    <>
                      <CloudOff className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                      Backup Drive: somente local (fotos excluídas da nuvem)
                    </>
                  )}
                </span>
              )}
            </div>

            {days.length > 0 && (
              <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setViewMode('timeline')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition cursor-pointer ${
                    viewMode === 'timeline'
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                  }`}
                >
                  <List className="h-3.5 w-3.5" />
                  Linha do tempo ({days.length})
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('compare')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition cursor-pointer ${
                    viewMode === 'compare'
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  Comparar datas
                </button>
              </div>
            )}
          </div>
        </section>

        {checkins.error && (
          <div
            role="alert"
            className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-4 py-3 text-sm font-medium text-[var(--danger)]"
          >
            {checkins.error}
          </div>
        )}

        {/* Conteúdo principal */}
        {checkins.loading ? (
          <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 text-center text-sm text-[var(--text-secondary)]">
            Carregando check-ins...
          </div>
        ) : days.length === 0 ? (
          <section className="grid grid-cols-1 gap-6 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-7">
              <h2 className="text-xl font-bold text-[var(--text)]">
                Registre seu primeiro check-in físico
              </h2>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                Tire 1 ou 2 fotos padronizadas (Frente e Costas) em jejum, com a mesma luz e
                distância. O Meu Espaço vincula automaticamente cada foto ao peso registrado no
                mesmo dia e salva tudo criptografado no seu servidor local.
              </p>
              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => handleOpenUpload(null)}
                  className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--primary)] px-4 text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--primary-hover)] cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Adicionar primeiro check-in
                </button>
                <button
                  type="button"
                  onClick={onOpenCheckinsTutorial}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-4 text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
                >
                  <BookOpen className="h-4 w-4 text-[var(--primary)]" />
                  Ler tutorial completo
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:col-span-5">
              <figure className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)]">
                <img
                  src="/guides/06-checkin-exemplo-frente.jpg"
                  alt="Exemplo ilustrativo de postura de frente"
                  className="aspect-[3/4] w-full object-cover"
                />
                <figcaption className="px-2.5 py-2 text-center text-xs font-semibold text-[var(--text-secondary)]">
                  Exemplo · Frente
                </figcaption>
              </figure>
              <figure className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)]">
                <img
                  src="/guides/07-checkin-exemplo-costas.jpg"
                  alt="Exemplo ilustrativo de postura de costas"
                  className="aspect-[3/4] w-full object-cover"
                />
                <figcaption className="px-2.5 py-2 text-center text-xs font-semibold text-[var(--text-secondary)]">
                  Exemplo · Costas
                </figcaption>
              </figure>
            </div>
          </section>
        ) : viewMode === 'compare' ? (
          <CheckinComparePanel checkins={days} />
        ) : (
          <div className="space-y-4">
            {days.map((day) => (
              <CheckinDayCard
                key={day.logDate}
                day={day}
                onInspectPhoto={(photo, targetDay) => setLightboxState({ photo, day: targetDay })}
                onAddPhotoForDate={(date) => handleOpenUpload(date)}
              />
            ))}
          </div>
        )}
      </div>

      <CheckinUploadModal
        open={uploadOpen}
        initialDate={uploadInitialDate}
        uploading={checkins.uploading}
        onClose={() => setUploadOpen(false)}
        onUploadPhoto={checkins.uploadPhoto}
        onWeightCreated={onWeightCreated}
      />

      <CheckinPhotoLightbox
        photo={lightboxState?.photo ?? null}
        day={lightboxState?.day ?? null}
        deleting={checkins.uploading}
        onClose={() => setLightboxState(null)}
        onDelete={checkins.deletePhoto}
      />
    </div>
  );
}
