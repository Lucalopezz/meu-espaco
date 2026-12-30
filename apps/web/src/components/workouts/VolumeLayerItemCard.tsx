import {
  computeExerciseEffectiveSets,
  resolveExerciseSetBlocks,
  type Exercise,
  type WorkoutSetBlock,
} from '@meu-espaco/shared';
import { ArrowDown, ArrowUp, Minus, Plus, SlidersHorizontal, Trash2 } from 'lucide-react';
import type { DraftLayerItem } from '../../hooks/useVolumeLayerDraft';
import {
  resolveLayerTargetExercise,
  type EffectiveWorkoutSession,
} from '../../lib/workoutLayers';
import {
  applyDeltaToSetBlocks,
  formatSetBlocksRepRange,
} from '../../lib/workoutSetBlocks';
import { SetBlocksEditor } from './SetBlocksEditor';

export interface VolumeLayerItemCardProps {
  item: DraftLayerItem;
  prevSession: EffectiveWorkoutSession | undefined;
  exerciseMap: Map<string, Exercise>;
  onRelink: (sessionExerciseId: string, exerciseId: string) => void;
  onStepDelta: (step: -1 | 1, minAllowedDelta: number) => void;
  onChangeDelta: (delta: number) => void;
  onEnableCustomBlocks: (
    inheritedBlocks: WorkoutSetBlock[],
    currentDelta: number,
    baseRawSets: number
  ) => void;
  onDisableCustomBlocks: () => void;
  onChangeBlocks: (nextBlocks: WorkoutSetBlock[], baseRawSets?: number) => void;
  onAddBlock: (baseRawSets?: number) => void;
  onChangeInsertPosition: (insertPosition: number | null) => void;
  onMovePosition: (direction: -1 | 1, maxPos: number) => void;
  onRemove: () => void;
}

/**
 * Card de um ajuste individual dentro do modal de camada de volume
 * (`+ Exercício`, `+ Séries`, `− Séries` ou `Blocos / Técnica`), reutilizando
 * `SetBlocksEditor` e oferecendo revinculação inline para itens órfãos.
 */
export function VolumeLayerItemCard({
  item,
  prevSession,
  exerciseMap,
  onRelink,
  onStepDelta,
  onChangeDelta,
  onEnableCustomBlocks,
  onDisableCustomBlocks,
  onChangeBlocks,
  onAddBlock,
  onChangeInsertPosition,
  onMovePosition,
  onRemove,
}: VolumeLayerItemCardProps) {
  const resolvedAddSets =
    item.action === 'add_sets' ? resolveLayerTargetExercise(prevSession, item, exerciseMap) : null;
  const prevEx = resolvedAddSets?.targetExercise ?? null;
  const extraEx =
    item.action === 'add_exercise' && item.exerciseId ? exerciseMap.get(item.exerciseId) : null;
  const prevCount = prevSession?.exercises.length ?? 0;

  const hasCustomBlocks =
    item.action === 'add_sets' && Boolean(item.setBlocks && item.setBlocks.length > 0);
  const inheritedBlocks = prevEx ? resolveExerciseSetBlocks(prevEx) : [];
  const previewBlocksForAddSets =
    item.action === 'add_sets' && prevEx
      ? hasCustomBlocks
        ? item.setBlocks!
        : applyDeltaToSetBlocks(inheritedBlocks, item.setsDelta)
      : [];
  const nextEffectiveForAddSets =
    item.action === 'add_sets' && prevEx
      ? computeExerciseEffectiveSets({
          sets: previewBlocksForAddSets.reduce((s, b) => s + b.sets, 0),
          repRange: formatSetBlocksRepRange(previewBlocksForAddSets),
          setBlocks: previewBlocksForAddSets,
        })
      : null;
  const effDelta =
    prevEx && nextEffectiveForAddSets !== null
      ? Math.round((nextEffectiveForAddSets - prevEx.effectiveSets) * 100) / 100
      : item.setsDelta;
  const minAllowedDelta = prevEx ? Math.max(-10, -(prevEx.sets - 1)) : -10;

  const addExBlocks: WorkoutSetBlock[] =
    item.action === 'add_exercise'
      ? item.setBlocks && item.setBlocks.length > 0
        ? item.setBlocks
        : [
            {
              type: 'work_set',
              sets: Math.max(1, item.setsDelta),
              repRange: item.repRange || '8-12',
              volumeFactor: 1,
            },
          ]
      : [];
  const addExEffective =
    item.action === 'add_exercise'
      ? computeExerciseEffectiveSets({
          sets: addExBlocks.reduce((s, b) => s + b.sets, 0),
          repRange: formatSetBlocksRepRange(addExBlocks),
          setBlocks: addExBlocks,
        })
      : 0;

  const badgeTone =
    item.action === 'add_exercise'
      ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
      : hasCustomBlocks || item.setsDelta < 0
        ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
        : 'bg-[var(--success-soft)] text-[var(--success)]';

  const badgeLabel =
    item.action === 'add_exercise'
      ? '+ Exercício'
      : hasCustomBlocks
        ? 'Blocos / Técnica'
        : item.setsDelta < 0
          ? '− Séries'
          : '+ Séries';

  return (
    <div
      className={`space-y-2 rounded-xl border px-3 py-2.5 text-xs ${
        resolvedAddSets?.isOrphaned
          ? 'border-[var(--warn)]/60 bg-[var(--warn-soft)]/30'
          : 'border-[var(--border)] bg-[var(--bg)]'
      }`}
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 font-semibold text-[var(--text-secondary)]">
          {prevSession?.name ?? 'Sessão'}
        </span>
        <span className={`rounded-md px-2 py-0.5 font-semibold ${badgeTone}`}>{badgeLabel}</span>

        <div className="min-w-[160px] flex-1 font-semibold text-[var(--text)]">
          {item.action === 'add_sets' ? (
            resolvedAddSets?.isOrphaned ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[var(--warn)]">
                  {resolvedAddSets.exerciseName
                    ? `${resolvedAddSets.exerciseName} (removido da sessão)`
                    : 'Exercício alterado/removido da sessão'}
                </span>
                {prevSession && prevSession.exercises.length > 0 && (
                  <select
                    value=""
                    onChange={(e) => {
                      const chosen = prevSession.exercises.find((ex) => ex.id === e.target.value);
                      if (chosen) onRelink(chosen.id, chosen.exerciseId);
                    }}
                    className="rounded-lg border border-[var(--warn)]/50 bg-[var(--bg)] px-2 py-1 text-[11px] font-medium text-[var(--text)]"
                  >
                    <option value="">Revincular exercício...</option>
                    {prevSession.exercises.map((ex, exIdx) => (
                      <option key={ex.id} value={ex.id}>
                        {exIdx + 1}.{' '}
                        {ex.exercise?.name ??
                          exerciseMap.get(ex.exerciseId)?.name ??
                          ex.exerciseId}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ) : (
              <span>
                {resolvedAddSets?.exerciseName}
                {prevEx && nextEffectiveForAddSets !== null && (
                  <span className="ml-1.5 text-[11px] font-normal text-[var(--text-muted)]">
                    ({prevEx.effectiveSets}s → {nextEffectiveForAddSets}s válidas
                    {effDelta !== 0 ? ` · ${effDelta > 0 ? `+${effDelta}s` : `${effDelta}s`}` : ''})
                  </span>
                )}
              </span>
            )
          ) : (
            <span>
              {extraEx?.name ?? item.exerciseId}
              <span className="ml-1.5 text-[11px] font-normal text-[var(--text-muted)]">
                ({addExEffective}s válidas)
              </span>
            </span>
          )}
        </div>

        {item.action === 'add_sets' && !hasCustomBlocks && (
          <div className="flex items-center gap-1.5">
            <div className="inline-flex items-center rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)]">
              <button
                type="button"
                onClick={() => onStepDelta(-1, minAllowedDelta)}
                disabled={item.setsDelta <= minAllowedDelta}
                title="Remover 1 série"
                className="flex h-7 w-7 items-center justify-center rounded-l-lg text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] disabled:opacity-40 cursor-pointer"
              >
                <Minus className="h-3 w-3" />
              </button>
              <input
                type="number"
                min={minAllowedDelta}
                max={15}
                value={item.setsDelta}
                onChange={(e) => {
                  const raw = e.target.value;
                  if (raw === '' || raw === '-') return;
                  const parsed = Number(raw);
                  if (Number.isNaN(parsed)) return;
                  onChangeDelta(Math.max(minAllowedDelta, Math.min(15, Math.trunc(parsed))));
                }}
                aria-label="Delta de séries"
                className="w-11 bg-transparent py-1 text-center text-xs font-semibold tabular-nums text-[var(--text)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onStepDelta(1, minAllowedDelta)}
                disabled={item.setsDelta >= 15}
                title="Somar 1 série"
                className="flex h-7 w-7 items-center justify-center rounded-r-lg text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>

            {prevEx && (
              <button
                type="button"
                onClick={() => onEnableCustomBlocks(inheritedBlocks, item.setsDelta, prevEx.sets)}
                title="Personalizar tipos de série (ex.: trocar uma Work-set por Rest-Pause, Muscle Round, Cluster...)"
                className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
              >
                <SlidersHorizontal className="h-3 w-3" />
                <span>Blocos</span>
              </button>
            )}
          </div>
        )}

        {item.action === 'add_sets' && hasCustomBlocks && (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAddBlock(prevEx?.sets)}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--primary)]/40 bg-[var(--primary-soft)]/50 px-2 text-[11px] font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              <span>Tipo</span>
            </button>
            <button
              type="button"
              onClick={onDisableCustomBlocks}
              title="Voltar para ajuste simples de ± séries"
              className="h-7 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-2 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text)] cursor-pointer"
            >
              ± Delta
            </button>
          </div>
        )}

        {item.action === 'add_exercise' && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onAddBlock()}
              className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--primary)]/40 bg-[var(--primary-soft)]/50 px-2 text-[11px] font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              <span>Tipo</span>
            </button>
            <label className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
              <span>Posição</span>
              <select
                value={item.insertPosition === null ? 'end' : String(item.insertPosition)}
                onChange={(e) =>
                  onChangeInsertPosition(e.target.value === 'end' ? null : Number(e.target.value))
                }
                className="max-w-[165px] rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-1 text-xs font-medium text-[var(--text)]"
              >
                <option value="0">1º (início da sessão)</option>
                {(prevSession?.exercises ?? []).map((ex, exIdx) => (
                  <option key={ex.id} value={String(exIdx + 1)}>
                    {exIdx + 2}º (após{' '}
                    {ex.exercise?.name ?? exerciseMap.get(ex.exerciseId)?.name ?? ex.exerciseId})
                  </option>
                ))}
                <option value="end">No final ({prevCount + 1}º)</option>
              </select>
            </label>
            <button
              type="button"
              onClick={() => onMovePosition(-1, prevCount)}
              title="Subir posição na sessão"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)] cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onMovePosition(1, prevCount)}
              title="Descer posição na sessão"
              className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)] cursor-pointer"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onRemove}
          className="rounded-lg p-1.5 text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
          title="Remover ajuste"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {(hasCustomBlocks || item.action === 'add_exercise') && (
        <div className="border-t border-[var(--border-light)] pt-2">
          <SetBlocksEditor
            compact
            blocks={hasCustomBlocks ? item.setBlocks! : addExBlocks}
            onChange={(nextBlocks) => onChangeBlocks(nextBlocks, prevEx?.sets)}
          />
        </div>
      )}
    </div>
  );
}
