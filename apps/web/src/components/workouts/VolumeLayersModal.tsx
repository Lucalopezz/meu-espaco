import type { Exercise, MuscleGroup, WorkoutPlan, WorkoutVolumeLayer } from '@meu-espaco/shared';
import { Layers, Plus, Trash2 } from 'lucide-react';
import {
  useVolumeLayerDraft,
  type SaveVolumeLayerPayload,
} from '../../hooks/useVolumeLayerDraft';
import { Modal } from '../ui/Modal';
import { ExerciseCatalogPicker } from './ExerciseCatalogPicker';
import { VolumeLayerItemCard } from './VolumeLayerItemCard';
import { VolumeLayerSessionPreview } from './VolumeLayerSessionPreview';

export type { SaveVolumeLayerPayload };

export interface VolumeLayersModalProps {
  open: boolean;
  plan: WorkoutPlan | null;
  layer: WorkoutVolumeLayer | null;
  exercises: Exercise[];
  muscles: MuscleGroup[];
  onClose: () => void;
  onSave: (payload: SaveVolumeLayerPayload) => Promise<void>;
  onDelete?: (layerId: string) => Promise<void>;
}

/**
 * Modal de criação e edição de camadas de escalabilidade de volume.
 * Delega estado e regras ao hook `useVolumeLayerDraft` e compõe subcomponentes
 * reutilizáveis (`VolumeLayerItemCard`, `ExerciseCatalogPicker`, `VolumeLayerSessionPreview`).
 */
export function VolumeLayersModal({
  open,
  plan,
  layer,
  exercises,
  muscles,
  onClose,
  onSave,
  onDelete,
}: VolumeLayersModalProps) {
  const vm = useVolumeLayerDraft({ open, plan, layer, exercises, onSave, onClose });

  if (!plan) return null;
  const isEdit = Boolean(layer);

  return (
    <Modal
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title={isEdit ? `Editar camada — ${layer?.name}` : 'Nova camada de volume'}
      subtitle="Camadas escalam cumulativamente sobre a camada anterior, ajustando séries/técnicas ou inserindo exercícios na posição desejada."
      maxWidth="max-w-3xl"
    >
      <form onSubmit={vm.handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--primary)]/30 bg-[var(--primary-soft)]/50 px-3.5 py-2 text-xs">
          <div className="flex items-center gap-2 text-[var(--text)]">
            <Layers className="h-4 w-4 shrink-0 text-[var(--primary)]" />
            <span>
              Construindo sobre: <strong>{vm.previousLayerLabel}</strong>
            </span>
          </div>
          <span className="text-[11px] text-[var(--text-secondary)]">
            Séries e exercícios de camadas anteriores já vêm acumulados abaixo.
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Nome da camada</span>
            <input
              type="text"
              required
              autoFocus
              value={vm.name}
              onChange={(e) => vm.setName(e.target.value)}
              placeholder="Ex.: Camada 2 — +Volume Costas"
              className="min-h-[42px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Descrição / objetivo</span>
            <input
              type="text"
              value={vm.description}
              onChange={(e) => vm.setDescription(e.target.value)}
              placeholder="Ex.: +1 exercício de dorsal e +1 série nos isoladores"
              className="min-h-[42px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
            />
          </label>
        </div>

        {/* Ajustes configurados nesta camada */}
        <div className="space-y-2">
          <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
            <Layers className="h-3.5 w-3.5 text-[var(--primary)]" />
            <span>Ajustes desta camada ({vm.items.length})</span>
          </h4>

          {vm.items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--text-muted)]">
              Escolha uma sessão abaixo para ajustar séries/técnicas sobre {vm.previousLayerLabel}{' '}
              ou incluir novos exercícios na ordem que preferir.
            </div>
          ) : (
            <div className="space-y-2">
              {vm.items.map((item, idx) => (
                <VolumeLayerItemCard
                  key={`${item.sessionId}-${item.action}-${idx}`}
                  item={item}
                  prevSession={vm.previousSessionMap.get(item.sessionId)}
                  exerciseMap={vm.exerciseMap}
                  onRelink={(seId, exId) => vm.relinkItem(idx, seId, exId)}
                  onStepDelta={(step, minDelta) => vm.stepSetsDelta(idx, step, minDelta)}
                  onChangeDelta={(delta) => vm.setItemDelta(idx, delta)}
                  onEnableCustomBlocks={(blocks, delta, baseRaw) =>
                    vm.enableCustomBlocksOnItem(idx, blocks, delta, baseRaw)
                  }
                  onDisableCustomBlocks={() => vm.disableCustomBlocksOnItem(idx)}
                  onChangeBlocks={(blocks, baseRaw) => vm.syncItemSetBlocks(idx, blocks, baseRaw)}
                  onAddBlock={(baseRaw) => vm.addBlockToItem(idx, baseRaw)}
                  onChangeInsertPosition={(pos) => vm.setItemInsertPosition(idx, pos)}
                  onMovePosition={(dir, maxPos) => vm.moveItemPosition(idx, dir, maxPos)}
                  onRemove={() => vm.removeItem(idx)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Seletor de sessão + ações para adicionar ajustes */}
        <div className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[var(--text)]">
              Sessão alvo para adicionar ajuste
            </span>
            <select
              value={vm.activePrevSession?.id ?? ''}
              onChange={(e) => vm.setSelectedSessionId(e.target.value)}
              className="min-h-[36px] rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold text-[var(--text)]"
            >
              {vm.previousEffectiveSessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.exercises.length} exerc. · {s.effectiveTotalSets}s)
                </option>
              ))}
            </select>
          </div>

          {vm.activePrevSession && vm.activePrevSession.exercises.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                1. Ajustar séries ou técnicas em exercício já presente em{' '}
                {vm.activePrevSession.name} ({vm.previousLayerLabel})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {vm.activePrevSession.exercises.map((ex, exIdx) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() =>
                      vm.addSetsAdjustment(vm.activePrevSession!.id, ex.id, ex.exerciseId)
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:border-[var(--success)] hover:text-[var(--success)] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    <span className="text-[10.5px] text-[var(--text-muted)]">{exIdx + 1}.</span>
                    <span>{ex.exercise?.name ?? ex.exerciseId}</span>
                    <span className="text-[10.5px] font-semibold text-[var(--primary)]">
                      ({ex.effectiveSets}s)
                    </span>
                    {ex.addedByLayerName && (
                      <span className="rounded bg-[var(--primary-soft)] px-1 text-[9.5px] font-semibold text-[var(--primary)]">
                        {ex.addedByLayerName}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-[var(--border-light)] pt-2.5">
            <ExerciseCatalogPicker
              title={`2. Adicionar exercício extra na sessão ${vm.activePrevSession?.name ?? ''}`}
              exercises={exercises}
              muscles={muscles}
              onAddExercise={vm.addExtraExercise}
              limit={20}
              maxHeightClass="max-h-36"
            />
          </div>

          {vm.activePrevSession && (
            <VolumeLayerSessionPreview
              sessionName={vm.activePrevSession.name}
              exercises={vm.sessionPreview}
            />
          )}
        </div>

        {vm.orphanedIndices.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--warn)]/60 bg-[var(--warn-soft)]/50 px-3.5 py-2.5 text-xs text-[var(--warn)]">
            <span>
              <strong>
                {vm.orphanedIndices.length}{' '}
                {vm.orphanedIndices.length === 1 ? 'ajuste órfão' : 'ajustes órfãos'}
              </strong>{' '}
              sem exercício vinculado na sessão. Revincule acima ou remova para poder salvar a
              camada.
            </span>
            <button
              type="button"
              onClick={vm.removeOrphanedItems}
              className="rounded-lg border border-[var(--warn)]/50 bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold text-[var(--warn)] hover:bg-[var(--warn-soft)] cursor-pointer"
            >
              Remover órfãos
            </button>
          </div>
        )}

        <div className="sticky -bottom-5 -mx-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-light)] bg-[var(--bg-elevated)] px-5 py-3">
          <div>
            {isEdit && layer && onDelete && (
              <button
                type="button"
                onClick={() => void onDelete(layer.id).then(onClose)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--danger)]/40 bg-[var(--danger-soft)]/50 px-3 py-2 text-xs font-semibold text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Excluir camada</span>
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={vm.saving || vm.orphanedIndices.length > 0}
              className="min-h-[40px] rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--primary-hover)] disabled:opacity-50 cursor-pointer"
            >
              {vm.saving ? 'Salvando...' : 'Salvar camada'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
