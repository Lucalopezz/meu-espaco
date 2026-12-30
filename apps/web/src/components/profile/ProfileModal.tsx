import type { BiologicalSex, UserProfile } from '@meu-espaco/shared';
import { Info } from 'lucide-react';
import { useEnergyProfile } from '../../hooks/useEnergyProfile';
import { Modal } from '../ui/Modal';
import { ProfileActivitySection } from './ProfileActivitySection';
import { ProfileGoalSuggestionsSection } from './ProfileGoalSuggestionsSection';

export interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  onSaved?: (profile: UserProfile) => void;
}

/**
 * Modal de configuração do perfil corporal, cálculo de gasto energético (Mifflin-St Jeor)
 * e sincronização das metas calóricas com o módulo de Dieta.
 */
export function ProfileModal({ open, onClose, onSaved }: ProfileModalProps) {
  const vm = useEnergyProfile({ open, onClose, onSaved });

  return (
    <Modal
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title="Perfil corporal e gasto energético"
      subtitle="Fórmula de Mifflin-St Jeor como base única de peso, gasto diário e metas em toda a aplicação."
      maxWidth="max-w-3xl"
    >
      {vm.loading ? (
        <div className="py-10 text-center text-sm text-[var(--text-secondary)]">
          Carregando perfil...
        </div>
      ) : (
        <form onSubmit={vm.handleSubmit} className="space-y-5">
          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              1. Dados pessoais (base da fórmula Mifflin-St Jeor)
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
              <label className="col-span-2 flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)] sm:col-span-1">
                <span>Sexo biológico</span>
                <select
                  value={vm.sex}
                  onChange={(e) => vm.setSex(e.target.value as BiologicalSex)}
                  className="min-h-[42px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-sm text-[var(--text)]"
                >
                  <option value="male">Masculino</option>
                  <option value="female">Feminino</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
                <span>Idade (anos)</span>
                <input
                  type="number"
                  min={12}
                  max={110}
                  required
                  value={vm.age}
                  onChange={(e) => vm.setAge(Number(e.target.value))}
                  className="min-h-[42px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
                <span>Altura (cm)</span>
                <input
                  type="number"
                  min={100}
                  max={250}
                  step={0.5}
                  required
                  value={vm.heightCm}
                  onChange={(e) => vm.setHeightCm(Number(e.target.value))}
                  className="min-h-[42px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
                />
              </label>

              <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
                <span>Peso (kg)</span>
                <input
                  type="number"
                  min={30}
                  max={350}
                  step={0.1}
                  required
                  value={vm.bodyWeightKg}
                  onChange={(e) => vm.setBodyWeightKg(Number(e.target.value))}
                  className="min-h-[42px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm font-semibold text-[var(--text)]"
                />
              </label>

              <label className="col-span-2 flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)] sm:col-span-1">
                <span>Nome (opcional)</span>
                <input
                  type="text"
                  value={vm.name}
                  onChange={(e) => vm.setName(e.target.value)}
                  placeholder="Seu nome"
                  className="min-h-[42px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
                />
              </label>
            </div>
          </section>

          <ProfileActivitySection
            weeklyWorkouts={vm.weeklyWorkouts}
            weeklyCardioSessions={vm.weeklyCardioSessions}
            dailySteps={vm.dailySteps}
            activityFactor={vm.activityFactor}
            recommendedFactor={vm.recommendedFactor}
            onChangeWorkouts={vm.setWeeklyWorkouts}
            onChangeCardio={vm.setWeeklyCardioSessions}
            onChangeSteps={vm.setDailySteps}
            onChangeFactor={vm.setActivityFactor}
          />

          <ProfileGoalSuggestionsSection
            bmr={vm.bmr}
            tdee={vm.tdee}
            activityFactor={vm.activityFactor}
            goalMode={vm.goalMode}
            selectedSuggestion={vm.selectedSuggestion}
            suggestions={vm.suggestions}
            onSelectGoalMode={vm.setGoalMode}
          />

          <label className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5 text-xs cursor-pointer select-none">
            <input
              type="checkbox"
              checked={vm.applySuggestionToGoals}
              onChange={(e) => vm.setApplySuggestionToGoals(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[var(--primary)]"
            />
            <div className="space-y-0.5">
              <div className="font-semibold text-[var(--text)]">
                Aplicar sugestão de calorias e macros ({vm.selectedSuggestion.suggestedKcal} kcal)
                às metas da Dieta
              </div>
              <p className="text-[var(--text-secondary)]">
                <Info className="mr-1 inline h-3.5 w-3.5 align-text-bottom text-[var(--primary)]" />
                O peso corporal ({vm.bodyWeightKg} kg) é sempre sincronizado automaticamente em toda
                a aplicação.{' '}
                {vm.currentGoalKcal !== null && (
                  <span>Meta atual salva na Dieta: {vm.currentGoalKcal} kcal.</span>
                )}
              </p>
            </div>
          </label>

          <div className="flex justify-end gap-2 border-t border-[var(--border-light)] pt-3">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] rounded-xl px-4 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={vm.saving}
              className="min-h-[42px] rounded-xl bg-[var(--primary)] px-5 py-2 text-sm font-semibold text-white hover:bg-[var(--primary-hover)] disabled:opacity-50 cursor-pointer"
            >
              {vm.saving ? 'Salvando...' : 'Salvar perfil'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
