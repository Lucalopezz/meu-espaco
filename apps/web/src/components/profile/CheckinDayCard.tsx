import { CHECKIN_POSE_LABELS, type BodyCheckinDay, type CheckinPhoto } from '@meu-espaco/shared';
import { Calendar, Maximize2, Plus, Scale, TrendingUp } from 'lucide-react';
import { formatCheckinDateBr } from '../../lib/imageUpload';

export interface CheckinDayCardProps {
  day: BodyCheckinDay;
  onInspectPhoto: (photo: CheckinPhoto, day: BodyCheckinDay) => void;
  onAddPhotoForDate: (logDate: string) => void;
}

/**
 * Cartão da linha do tempo representando todos os registros fotográficos de um dia,
 * exibindo o peso vinculado àquela data e a média móvel de 7 dias lado a lado.
 */
export function CheckinDayCard({
  day,
  onInspectPhoto,
  onAddPhotoForDate,
}: CheckinDayCardProps) {
  return (
    <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 sm:p-5 shadow-xs">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-light)] pb-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary-soft)] px-3 py-1.5 text-xs sm:text-sm font-bold text-[var(--primary)]">
            <Calendar className="h-4 w-4" />
            {formatCheckinDateBr(day.logDate)}
          </span>

          {day.weightKg !== null ? (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400">
              <Scale className="h-3.5 w-3.5" />
              {day.weightKg.toFixed(1).replace('.', ',')} kg
              {day.weightFasting === false && (
                <span className="text-[11px] font-medium opacity-80">(sem jejum)</span>
              )}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-muted)]">
              <Scale className="h-3.5 w-3.5" />
              Sem pesagem neste dia
            </span>
          )}

          {day.movingAvg7dKg !== null && (
            <span className="inline-flex items-center gap-1 rounded-xl bg-[var(--bg-subtle)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)]">
              <TrendingUp className="h-3.5 w-3.5 text-[var(--primary)]" />
              Média 7d: {day.movingAvg7dKg.toFixed(1).replace('.', ',')} kg
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onAddPhotoForDate(day.logDate)}
          className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Adicionar foto
        </button>
      </header>

      {day.weightNotes && (
        <p className="mt-3 text-xs text-[var(--text-secondary)]">
          <strong className="text-[var(--text)]">Nota da pesagem:</strong> {day.weightNotes}
        </p>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {day.photos.map((photo) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => onInspectPhoto(photo, day)}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)] text-left transition hover:border-[var(--primary)]/60 hover:shadow-md cursor-pointer"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--bg-subtle)]">
              <img
                src={photo.url}
                alt={`Foto ${CHECKIN_POSE_LABELS[photo.pose]} em ${formatCheckinDateBr(photo.logDate)}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
              <span className="absolute left-2.5 top-2.5 rounded-lg bg-black/65 px-2.5 py-1 text-xs font-bold text-white backdrop-blur-xs">
                {CHECKIN_POSE_LABELS[photo.pose]}
              </span>
              <span className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-lg bg-black/55 text-white opacity-85 transition group-hover:opacity-100">
                <Maximize2 className="h-4 w-4" />
              </span>
            </div>

            {photo.notes && (
              <div className="p-3 text-xs leading-relaxed text-[var(--text-secondary)]">
                {photo.notes}
              </div>
            )}
          </button>
        ))}
      </div>
    </section>
  );
}
