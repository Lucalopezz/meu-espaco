import {
  computeExerciseEffectiveSets,
  type Exercise,
  type WorkoutSetBlock,
} from '@meu-espaco/shared';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { SetBlocksEditor } from './SetBlocksEditor';

export interface DraftSessionExercise {
  id?: string;
  exerciseId: string;
  sets: number;
  repRange: string;
  setBlocks: WorkoutSetBlock[];
  baseLoadKg: number | null;
  restSeconds: number;
  notes: string;
}

export interface SessionExerciseItemCardProps {
  index: number;
  totalCount: number;
  item: DraftSessionExercise;
  exercise: Exercise | undefined;
  primaryMuscleName: string;
  onMove: (direction: -1 | 1) => void;
  onChangeLoad: (baseLoadKg: number | null) => void;
  onChangeBlocks: (nextBlocks: WorkoutSetBlock[]) => void;
  onAddBlock: () => void;
  onChangeNotes: (notes: string) => void;
  onRemove: () => void;
}

/**
 * Card editável de um exercício dentro do modal de sessão (`SessionModal`),
 * reutilizando `SetBlocksEditor` para configurar séries, técnicas e equivalência.
 */
export function SessionExerciseItemCard({
  index,
  totalCount,
  item,
  exercise,
  primaryMuscleName,
  onMove,
  onChangeLoad,
  onChangeBlocks,
  onAddBlock,
  onChangeNotes,
  onRemove,
}: SessionExerciseItemCardProps) {
  const effectiveSets = computeExerciseEffectiveSets(item);

  return (
    <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => onMove(-1)}
            disabled={index === 0}
            className="text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-25 cursor-pointer"
            title="Mover para cima"
          >
            <ArrowUp className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => onMove(1)}
            disabled={index === totalCount - 1}
            className="text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-25 cursor-pointer"
            title="Mover para baixo"
          >
            <ArrowDown className="h-3 w-3" />
          </button>
        </div>

        <div className="min-w-[150px] flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-[var(--text)]">
              {index + 1}. {exercise?.name ?? item.exerciseId}
            </span>
            <span className="rounded-md bg-[var(--primary-soft)] px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums text-[var(--primary)]">
              {effectiveSets} {effectiveSets === 1 ? 'série válida' : 'séries válidas'}
            </span>
          </div>
          <div className="text-[10.5px] text-[var(--text-muted)]">{primaryMuscleName}</div>
        </div>

        <label className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
          <span>Carga</span>
          <input
            type="number"
            min={0}
            step={0.5}
            placeholder="kg"
            value={item.baseLoadKg ?? ''}
            onChange={(e) => onChangeLoad(e.target.value === '' ? null : Number(e.target.value))}
            className="w-16 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-1 text-center text-xs text-[var(--text)]"
          />
        </label>

        <button
          type="button"
          onClick={onAddBlock}
          className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[var(--border)] px-2 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
          title="Adicionar outro tipo de série neste exercício (ex.: Back-off ou Muscle Round)"
        >
          <Plus className="h-3 w-3" />
          <span>Tipo</span>
        </button>

        <button
          type="button"
          onClick={onRemove}
          className="rounded-lg p-1 text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
          title="Remover exercício"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="pl-4">
        <SetBlocksEditor blocks={item.setBlocks} onChange={onChangeBlocks} />
      </div>

      <div className="pl-4">
        <input
          type="text"
          value={item.notes}
          onChange={(e) => onChangeNotes(e.target.value)}
          placeholder="Observações (ex.: RIR 1/0, cadência, observações de execução)..."
          className="w-full rounded-lg border border-[var(--border-light)] bg-[var(--bg-subtle)]/40 px-2.5 py-1 text-[11.5px] text-[var(--text-secondary)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none"
        />
      </div>
    </div>
  );
}
