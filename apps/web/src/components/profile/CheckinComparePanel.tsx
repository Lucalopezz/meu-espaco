import {
  CHECKIN_POSE_LABELS,
  type BodyCheckinDay,
  type CheckinPhotoPose,
} from '@meu-espaco/shared';
import { ArrowRight, Calendar, Scale } from 'lucide-react';
import { useMemo, useState } from 'react';
import { diffCheckinDays, formatCheckinDateBr } from '../../lib/imageUpload';

export interface CheckinComparePanelProps {
  checkins: BodyCheckinDay[];
}

const POSES: CheckinPhotoPose[] = ['front', 'back', 'side', 'other'];

/**
 * Painel de comparação lado a lado (Antes vs. Depois) entre duas datas de check-in,
 * filtrando por pose e calculando automaticamente dias decorridos e variação de peso.
 */
export function CheckinComparePanel({ checkins }: CheckinComparePanelProps) {
  const [pose, setPose] = useState<CheckinPhotoPose>('front');

  const daysWithPose = useMemo(
    () => checkins.filter((day) => day.photos.some((p) => p.pose === pose)),
    [checkins, pose]
  );

  const defaultBeforeDate =
    daysWithPose.length >= 2
      ? daysWithPose[daysWithPose.length - 1].logDate
      : daysWithPose[0]?.logDate ?? '';
  const defaultAfterDate = daysWithPose[0]?.logDate ?? '';

  const [beforeDate, setBeforeDate] = useState<string>(defaultBeforeDate);
  const [afterDate, setAfterDate] = useState<string>(defaultAfterDate);

  const effectiveBefore =
    daysWithPose.find((d) => d.logDate === beforeDate) ??
    (daysWithPose.length >= 2 ? daysWithPose[daysWithPose.length - 1] : daysWithPose[0] ?? null);
  const effectiveAfter =
    daysWithPose.find((d) => d.logDate === afterDate) ?? daysWithPose[0] ?? null;

  const beforePhoto = effectiveBefore?.photos.find((p) => p.pose === pose) ?? null;
  const afterPhoto = effectiveAfter?.photos.find((p) => p.pose === pose) ?? null;

  const daysDelta =
    effectiveBefore && effectiveAfter
      ? diffCheckinDays(effectiveBefore.logDate, effectiveAfter.logDate)
      : null;

  const weightDelta =
    effectiveBefore?.weightKg !== null &&
    effectiveBefore?.weightKg !== undefined &&
    effectiveAfter?.weightKg !== null &&
    effectiveAfter?.weightKg !== undefined
      ? Math.round((effectiveAfter.weightKg - effectiveBefore.weightKg) * 10) / 10
      : null;

  return (
    <section className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-[var(--text)]">
            Comparador Antes vs. Depois
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Selecione a pose e duas datas para comparar sua evolução visual junto da variação de peso.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {POSES.map((p) => {
            const count = checkins.filter((d) => d.photos.some((ph) => ph.pose === p)).length;
            const active = pose === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => setPose(p)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[var(--primary)] text-white'
                    : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                {CHECKIN_POSE_LABELS[p]} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {daysWithPose.length < 2 ? (
        <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-8 text-center text-sm text-[var(--text-secondary)]">
          Cadastre pelo menos <strong>2 datas diferentes</strong> com foto de{' '}
          <strong>{CHECKIN_POSE_LABELS[pose]}</strong> para habilitar a comparação lado a lado.
        </div>
      ) : (
        <>
          {/* Seletores de data + resumo de delta */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:items-end">
            <div>
              <label
                htmlFor="compare-before-date"
                className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Data inicial (Antes)
              </label>
              <select
                id="compare-before-date"
                value={effectiveBefore?.logDate ?? ''}
                onChange={(e) => setBeforeDate(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
              >
                {daysWithPose.map((d) => (
                  <option key={d.logDate} value={d.logDate}>
                    {formatCheckinDateBr(d.logDate)}
                    {d.weightKg !== null ? ` — ${d.weightKg.toFixed(1).replace('.', ',')} kg` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col items-center justify-center rounded-xl bg-[var(--bg-subtle)] px-3 py-2 text-center">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text)]">
                <Calendar className="h-3.5 w-3.5 text-[var(--primary)]" />
                {daysDelta !== null ? `${Math.abs(daysDelta)} dias` : '—'}
                <ArrowRight className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                <Scale className="h-3.5 w-3.5 text-emerald-500" />
                {weightDelta !== null
                  ? `${weightDelta > 0 ? '+' : ''}${weightDelta.toFixed(1).replace('.', ',')} kg`
                  : 'Peso N/D'}
              </div>
              <span className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                Intervalo e delta de peso
              </span>
            </div>

            <div>
              <label
                htmlFor="compare-after-date"
                className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Data mais recente (Depois)
              </label>
              <select
                id="compare-after-date"
                value={effectiveAfter?.logDate ?? ''}
                onChange={(e) => setAfterDate(e.target.value)}
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--text)]"
              >
                {daysWithPose.map((d) => (
                  <option key={d.logDate} value={d.logDate}>
                    {formatCheckinDateBr(d.logDate)}
                    {d.weightKg !== null ? ` — ${d.weightKg.toFixed(1).replace('.', ',')} kg` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Fotos lado a lado */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              { label: 'Antes', day: effectiveBefore, photo: beforePhoto },
              { label: 'Depois', day: effectiveAfter, photo: afterPhoto },
            ].map(({ label, day, photo }) => (
              <div
                key={label}
                className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--bg)]"
              >
                <div className="flex items-center justify-between border-b border-[var(--border-light)] px-4 py-2.5 text-xs">
                  <span className="font-bold text-[var(--text)]">
                    {label} · {day ? formatCheckinDateBr(day.logDate) : ''}
                  </span>
                  <span className="font-semibold text-[var(--text-secondary)]">
                    {day?.weightKg !== null && day?.weightKg !== undefined
                      ? `${day.weightKg.toFixed(1).replace('.', ',')} kg`
                      : 'Sem peso'}
                  </span>
                </div>
                {photo ? (
                  <div className="aspect-[3/4] w-full bg-[var(--bg-subtle)]">
                    <img
                      src={photo.url}
                      alt={`${label} — ${CHECKIN_POSE_LABELS[pose]}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
