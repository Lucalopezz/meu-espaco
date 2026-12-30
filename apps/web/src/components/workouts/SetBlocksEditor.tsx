import {
  WORKOUT_SET_TYPES,
  WORKOUT_SET_TYPE_META,
  type WorkoutSetBlock,
  type WorkoutSetType,
} from '@meu-espaco/shared';
import { X } from 'lucide-react';
import {
  changeSetBlockType,
  removeSetBlockAt,
  updateSetBlockAt,
} from '../../lib/workoutSetBlocks';

export interface SetBlocksEditorProps {
  blocks: WorkoutSetBlock[];
  onChange: (nextBlocks: WorkoutSetBlock[]) => void;
  compact?: boolean;
}

/**
 * Editor reutilizável de blocos de tipos de série (Work-set, Top Set, Back-off,
 * Muscle Round, Cluster, Rest-Pause, Drop-Set, Myo-Reps e Deadstop) com fator
 * de equivalência editável — compartilhado entre `SessionModal` e `VolumeLayersModal`.
 */
export function SetBlocksEditor({ blocks, onChange, compact = false }: SetBlocksEditorProps) {
  return (
    <div className="space-y-1.5">
      {blocks.map((block, bIdx) => {
        const blockEffective = Math.round(block.sets * block.volumeFactor * 100) / 100;
        const isWeighted = block.volumeFactor !== 1;
        return (
          <div
            key={`block-${bIdx}`}
            className={`flex flex-wrap items-center gap-1.5 rounded-lg px-2 py-1.5 ${
              compact ? 'bg-[var(--bg-subtle)]/70' : 'bg-[var(--bg-subtle)]'
            }`}
          >
            <select
              value={block.type}
              onChange={(e) =>
                onChange(changeSetBlockType(blocks, bIdx, e.target.value as WorkoutSetType))
              }
              title={WORKOUT_SET_TYPE_META[block.type].description}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs font-semibold text-[var(--text)] cursor-pointer"
            >
              {WORKOUT_SET_TYPES.map((t) => (
                <option key={t} value={t}>
                  {WORKOUT_SET_TYPE_META[t].label}
                </option>
              ))}
            </select>

            <label className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
              <span>Séries</span>
              <input
                type="number"
                min={1}
                max={30}
                value={block.sets}
                onChange={(e) => {
                  const sets = Math.max(1, Math.min(30, Number(e.target.value) || 1));
                  onChange(updateSetBlockAt(blocks, bIdx, { sets }));
                }}
                className="w-12 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-1.5 py-1 text-center text-xs font-semibold text-[var(--text)]"
              />
            </label>

            <label className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
              <span>Reps</span>
              <input
                type="text"
                value={block.repRange}
                onChange={(e) =>
                  onChange(updateSetBlockAt(blocks, bIdx, { repRange: e.target.value }))
                }
                className="w-24 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-1.5 py-1 text-center text-xs text-[var(--text)]"
              />
            </label>

            <label
              className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)]"
              title="Quantas séries válidas cada série deste tipo conta no volume semanal"
            >
              <span>Equiv.</span>
              <input
                type="number"
                min={0.25}
                max={4}
                step={0.25}
                value={block.volumeFactor}
                onChange={(e) => {
                  const volumeFactor = Math.max(0.25, Math.min(4, Number(e.target.value) || 1));
                  onChange(updateSetBlockAt(blocks, bIdx, { volumeFactor }));
                }}
                className="w-14 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-1.5 py-1 text-center text-xs font-semibold text-[var(--text)]"
              />
              <span>×</span>
            </label>

            {isWeighted && (
              <span className="rounded-md bg-[var(--warn-soft)] px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums text-[var(--warn)]">
                = {blockEffective}s
              </span>
            )}

            {blocks.length > 1 && (
              <button
                type="button"
                onClick={() => onChange(removeSetBlockAt(blocks, bIdx))}
                title="Remover bloco"
                className="ml-auto rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
