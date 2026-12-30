import { ACTIVITY_LEVEL_PRESETS } from '@meu-espaco/shared';
import { Activity, Footprints, Sparkles } from 'lucide-react';

export interface ProfileActivitySectionProps {
  weeklyWorkouts: number;
  weeklyCardioSessions: number;
  dailySteps: number;
  activityFactor: number;
  recommendedFactor: number;
  onChangeWorkouts: (value: number) => void;
  onChangeCardio: (value: number) => void;
  onChangeSteps: (value: number) => void;
  onChangeFactor: (value: number) => void;
}

/**
 * Seção de seleção e recomendação do fator de atividade diária no modal de perfil.
 */
export function ProfileActivitySection({
  weeklyWorkouts,
  weeklyCardioSessions,
  dailySteps,
  activityFactor,
  recommendedFactor,
  onChangeWorkouts,
  onChangeCardio,
  onChangeSteps,
  onChangeFactor,
}: ProfileActivitySectionProps) {
  return (
    <section className="space-y-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-subtle)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text)]">
            <Activity className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>2. Como escolher seu fator de atividade</span>
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            Informe sua rotina semanal abaixo para receber uma recomendação ou selecione diretamente
            um dos níveis (considere passos diários, treinos e cardio juntos).
          </p>
        </div>
        <button
          type="button"
          onClick={() => onChangeFactor(recommendedFactor)}
          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[var(--primary-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white cursor-pointer"
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Usar sugerido ({recommendedFactor})</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
          <span>Treinos/semana</span>
          <input
            type="number"
            min={0}
            max={14}
            value={weeklyWorkouts}
            onChange={(e) => onChangeWorkouts(Number(e.target.value))}
            className="min-h-[38px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text)]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
          <span>Cardios/semana</span>
          <input
            type="number"
            min={0}
            max={14}
            value={weeklyCardioSessions}
            onChange={(e) => onChangeCardio(Number(e.target.value))}
            className="min-h-[38px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text)]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1">
            <Footprints className="h-3 w-3" />
            Passos/dia (média)
          </span>
          <input
            type="number"
            min={0}
            max={50000}
            step={500}
            value={dailySteps}
            onChange={(e) => onChangeSteps(Number(e.target.value))}
            className="min-h-[38px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-sm text-[var(--text)]"
          />
        </label>
        <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
          <span>Fator ativo (ajuste fino)</span>
          <input
            type="number"
            min={1.1}
            max={2.4}
            step={0.025}
            required
            value={activityFactor}
            onChange={(e) => onChangeFactor(Number(e.target.value))}
            className="min-h-[38px] rounded-xl border border-[var(--primary)]/50 bg-[var(--bg)] px-3 py-1.5 text-sm font-bold text-[var(--primary)]"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {ACTIVITY_LEVEL_PRESETS.map((preset) => {
          const selected = Math.abs(activityFactor - preset.factor) < 0.005;
          const isRec = Math.abs(recommendedFactor - preset.factor) < 0.005;
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onChangeFactor(preset.factor)}
              className={`flex flex-col gap-1 rounded-xl border p-3 text-left transition cursor-pointer ${
                selected
                  ? 'border-[var(--primary)] bg-[var(--primary-soft)]/70'
                  : 'border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className="text-xs font-bold text-[var(--text)]">
                  {preset.label}{' '}
                  <span className="font-mono text-[var(--primary)]">({preset.factor})</span>
                </span>
                {isRec && (
                  <span className="rounded-full bg-[var(--success-soft)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--success)]">
                    Sugerido
                  </span>
                )}
              </div>
              <div className="text-[11px] font-medium text-[var(--text-secondary)]">
                {preset.workoutsGuide} · {preset.cardioGuide}
              </div>
              <div className="text-[11px] text-[var(--text-muted)]">
                {preset.stepsGuide} — {preset.routineGuide}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
