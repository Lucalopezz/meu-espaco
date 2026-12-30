import type { Exercise, MuscleGroup } from '@meu-espaco/shared';
import { Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { filterExercisesCatalog } from '../../lib/workoutSetBlocks';

export interface ExerciseCatalogPickerProps {
  title: string;
  exercises: Exercise[];
  muscles: MuscleGroup[];
  onAddExercise: (exercise: Exercise) => void;
  limit?: number;
  maxHeightClass?: string;
}

/**
 * Buscador e filtro reutilizável do catálogo de exercícios (por texto e grupamento
 * muscular), compartilhado entre `SessionModal` e `VolumeLayersModal`.
 */
export function ExerciseCatalogPicker({
  title,
  exercises,
  muscles,
  onAddExercise,
  limit = 25,
  maxHeightClass = 'max-h-40',
}: ExerciseCatalogPickerProps) {
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('');

  const muscleMap = useMemo(() => new Map(muscles.map((m) => [m.id, m.name])), [muscles]);

  const filtered = useMemo(
    () => filterExercisesCatalog(exercises, muscleMap, search, muscleFilter, limit),
    [exercises, muscleMap, search, muscleFilter, limit]
  );

  return (
    <div className="space-y-2">
      <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
        {title}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[180px] flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar exercício no catálogo..."
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] pl-8 pr-3 py-1.5 text-xs text-[var(--text)]"
          />
        </div>
        <select
          value={muscleFilter}
          onChange={(e) => setMuscleFilter(e.target.value)}
          className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5 text-xs text-[var(--text)]"
        >
          <option value="">Todos os músculos</option>
          {muscles.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      <div className={`${maxHeightClass} space-y-1 overflow-y-auto pr-1`}>
        {filtered.map((ex) => (
          <div
            key={ex.id}
            className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs"
          >
            <div className="min-w-0 truncate">
              <span className="font-medium text-[var(--text)]">{ex.name}</span>
              <span className="ml-2 text-[10.5px] text-[var(--text-muted)]">
                {muscleMap.get(ex.primaryMuscleId)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onAddExercise(ex)}
              className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[var(--primary-soft)] px-2 py-1 text-[11px] font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white cursor-pointer"
            >
              <Plus className="h-3 w-3" />
              Adicionar
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
