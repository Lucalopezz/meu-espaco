import type { CalorieGoalMode, CalorieGoalSuggestion } from '@meu-espaco/shared';
import { Calculator, Check, Flame } from 'lucide-react';

export interface ProfileGoalSuggestionsSectionProps {
  bmr: number;
  tdee: number;
  activityFactor: number;
  goalMode: CalorieGoalMode;
  selectedSuggestion: CalorieGoalSuggestion;
  suggestions: CalorieGoalSuggestion[];
  onSelectGoalMode: (mode: CalorieGoalMode) => void;
}

/**
 * Painel de resultados Mifflin-St Jeor (TMB, GET/TDEE e meta sugerida) e grade de
 * seleção de objetivo calórico no modal de perfil.
 */
export function ProfileGoalSuggestionsSection({
  bmr,
  tdee,
  activityFactor,
  goalMode,
  selectedSuggestion,
  suggestions,
  onSelectGoalMode,
}: ProfileGoalSuggestionsSectionProps) {
  return (
    <>
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
            <Calculator className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>TMB (Basal — Mifflin-St Jeor)</span>
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[var(--text)]">
            {bmr} <span className="text-xs font-medium text-[var(--text-muted)]">kcal/dia</span>
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
            Gasto em repouso absoluto
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg)] p-3.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
            <Flame className="h-3.5 w-3.5 text-[#e67c00]" />
            <span>GET / TDEE (Manutenção)</span>
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[var(--text)]">
            {tdee} <span className="text-xs font-medium text-[var(--text-muted)]">kcal/dia</span>
          </div>
          <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
            TMB × {activityFactor} (fator de atividade)
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--primary)]/40 bg-[var(--primary-soft)]/60 p-3.5">
          <div className="text-xs font-semibold text-[var(--primary)]">
            Sugestão para seu objetivo
          </div>
          <div className="mt-1 text-2xl font-bold tabular-nums text-[var(--text)]">
            {selectedSuggestion.suggestedKcal}{' '}
            <span className="text-xs font-medium text-[var(--text-secondary)]">kcal/dia</span>
          </div>
          <div className="mt-0.5 text-[11px] font-medium text-[var(--text-secondary)] tabular-nums">
            P {selectedSuggestion.suggestedProteinG}g · C {selectedSuggestion.suggestedCarbsG}g · G{' '}
            {selectedSuggestion.suggestedFatG}g
          </div>
        </div>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          3. Selecione o objetivo da dieta
        </h3>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {suggestions.map((sug) => {
            const selected = sug.mode === goalMode;
            return (
              <button
                key={sug.mode}
                type="button"
                onClick={() => onSelectGoalMode(sug.mode)}
                className={`flex flex-col justify-between gap-1.5 rounded-xl border p-3 text-left transition cursor-pointer ${
                  selected
                    ? 'border-[var(--primary)] bg-[var(--primary-soft)]/70'
                    : 'border-[var(--border)] bg-[var(--bg)] hover:bg-[var(--bg-hover)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-bold text-[var(--text)]">{sug.label}</span>
                    {selected && <Check className="h-4 w-4 shrink-0 text-[var(--primary)]" />}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-snug text-[var(--text-muted)]">
                    {sug.description}
                  </p>
                </div>
                <div className="border-t border-[var(--border-light)] pt-1.5 text-xs tabular-nums">
                  <strong className="text-[var(--text)]">{sug.suggestedKcal} kcal</strong>
                  <span className="ml-1.5 text-[11px] text-[var(--text-secondary)]">
                    ({sug.deltaKcal > 0 ? `+${sug.deltaKcal}` : sug.deltaKcal} kcal)
                  </span>
                  <div className="text-[10.5px] text-[var(--text-muted)]">
                    P {sug.suggestedProteinPerKg} · C {sug.suggestedCarbsPerKg} · G{' '}
                    {sug.suggestedFatPerKg} g/kg
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
