import {
  computeExerciseEffectiveSets,
  resolveExerciseSetBlocks,
  type Exercise,
  type MuscleGroup,
  type WorkoutSession,
  type WorkoutSetBlock,
} from '@meu-espaco/shared';
import { useEffect, useMemo, useState } from 'react';
import {
  appendSuggestedSetBlock,
  ensureNonEmptySetBlocks,
  formatSetBlocksRepRange,
} from '../../lib/workoutSetBlocks';
import { Modal } from '../ui/Modal';
import { ExerciseCatalogPicker } from './ExerciseCatalogPicker';
import {
  SessionExerciseItemCard,
  type DraftSessionExercise,
} from './SessionExerciseItemCard';

export type { DraftSessionExercise };

export interface SaveSessionPayload {
  sessionId?: string;
  name: string;
  subtitle: string;
  color: string;
  exercises: DraftSessionExercise[];
}

export interface SessionModalProps {
  open: boolean;
  session: WorkoutSession | null;
  exercises: Exercise[];
  muscles: MuscleGroup[];
  onClose: () => void;
  onSave: (payload: SaveSessionPayload) => Promise<void>;
  onDelete?: (sessionId: string) => Promise<void>;
}

/**
 * Sincroniza `sets` (bruto) e `repRange` de um rascunho de exercício a partir dos seus `setBlocks`.
 */
function syncDraftFromBlocks(
  item: DraftSessionExercise,
  setBlocks: WorkoutSetBlock[]
): DraftSessionExercise {
  const safeBlocks = ensureNonEmptySetBlocks(setBlocks);
  return {
    ...item,
    setBlocks: safeBlocks,
    sets: safeBlocks.reduce((acc, b) => acc + b.sets, 0),
    repRange: formatSetBlocksRepRange(safeBlocks),
  };
}

/**
 * Modal de criação e edição de uma sessão de treino, compondo `SessionExerciseItemCard`
 * e `ExerciseCatalogPicker` para manter a UI enxuta e reutilizável.
 */
export function SessionModal({
  open,
  session,
  exercises,
  muscles,
  onClose,
  onSave,
  onDelete,
}: SessionModalProps) {
  const isEdit = Boolean(session);
  const [name, setName] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [color, setColor] = useState('#0b8043');
  const [items, setItems] = useState<DraftSessionExercise[]>([]);
  const [saving, setSaving] = useState(false);

  const exerciseMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);
  const muscleMap = useMemo(() => new Map(muscles.map((m) => [m.id, m.name])), [muscles]);

  useEffect(() => {
    if (!open) return;
    if (session) {
      setName(session.name);
      setSubtitle(session.subtitle || '');
      setColor(session.color || '#0b8043');
      setItems(
        session.exercises.map((e) => ({
          id: e.id,
          exerciseId: e.exerciseId,
          sets: e.sets,
          repRange: e.repRange,
          setBlocks: resolveExerciseSetBlocks(e).map((b) => ({ ...b })),
          baseLoadKg: e.baseLoadKg,
          restSeconds: e.restSeconds,
          notes: e.notes || '',
        }))
      );
    } else {
      setName('');
      setSubtitle('');
      setColor('#1a73e8');
      setItems([]);
    }
  }, [open, session]);

  const totalEffectiveSets = useMemo(
    () =>
      Math.round(items.reduce((sum, item) => sum + computeExerciseEffectiveSets(item), 0) * 100) /
      100,
    [items]
  );

  const addExercise = (ex: Exercise) => {
    const defaultSets = ex.defaultSets || 3;
    const defaultRep = ex.repRange || '8-12';
    setItems((prev) => [
      ...prev,
      {
        exerciseId: ex.id,
        sets: defaultSets,
        repRange: defaultRep,
        setBlocks: [{ type: 'work_set', sets: defaultSets, repRange: defaultRep, volumeFactor: 1 }],
        baseLoadKg: ex.baseLoadKg,
        restSeconds: 120,
        notes: '',
      },
    ]);
  };

  const moveItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      [next[idx], next[target]] = [next[target], next[idx]];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave({
        sessionId: session?.id,
        name: name.trim(),
        subtitle: subtitle.trim(),
        color,
        exercises: items,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onOpenChange={(v) => !v && onClose()}
      title={isEdit ? `Editar sessão — ${session?.name}` : 'Nova sessão de treino'}
      maxWidth="max-w-4xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Nome da sessão</span>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Upper A, Push, Treino A..."
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Subtítulo / foco</span>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Ex.: Peito + Costas + Braços"
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Cor</span>
            <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-6 w-8 cursor-pointer border-0 bg-transparent p-0"
              />
              <span className="font-mono text-xs text-[var(--text-secondary)]">{color}</span>
            </div>
          </label>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              Exercícios na sessão ({items.length} · {totalEffectiveSets} séries válidas)
            </h4>
            <span className="text-[11px] text-[var(--text-muted)]">
              Padrão: Work-set (1×) · ajuste o tipo ou combine blocos no mesmo exercício
            </span>
          </div>

          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--text-muted)]">
              Busque e adicione exercícios no catálogo abaixo.
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((item, idx) => {
                const ex = exerciseMap.get(item.exerciseId);
                return (
                  <SessionExerciseItemCard
                    key={`${item.id ?? item.exerciseId}-${idx}`}
                    index={idx}
                    totalCount={items.length}
                    item={item}
                    exercise={ex}
                    primaryMuscleName={ex ? (muscleMap.get(ex.primaryMuscleId) ?? '') : ''}
                    onMove={(dir) => moveItem(idx, dir)}
                    onChangeLoad={(baseLoadKg) =>
                      setItems((prev) =>
                        prev.map((x, i) => (i === idx ? { ...x, baseLoadKg } : x))
                      )
                    }
                    onChangeBlocks={(nextBlocks) =>
                      setItems((prev) =>
                        prev.map((x, i) => (i === idx ? syncDraftFromBlocks(x, nextBlocks) : x))
                      )
                    }
                    onAddBlock={() =>
                      setItems((prev) =>
                        prev.map((x, i) =>
                          i === idx
                            ? syncDraftFromBlocks(x, appendSuggestedSetBlock(x.setBlocks))
                            : x
                        )
                      )
                    }
                    onChangeNotes={(notes) =>
                      setItems((prev) => prev.map((x, i) => (i === idx ? { ...x, notes } : x)))
                    }
                    onRemove={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                  />
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
          <ExerciseCatalogPicker
            title="Adicionar exercício do catálogo"
            exercises={exercises}
            muscles={muscles}
            onAddExercise={addExercise}
            limit={30}
            maxHeightClass="max-h-44"
          />
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-light)] pt-3">
          <div>
            {isEdit && session && onDelete && (
              <button
                type="button"
                onClick={() => void onDelete(session.id).then(onClose)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
              >
                Excluir sessão
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-[var(--primary)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--primary-hover)] disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Salvando...' : 'Salvar sessão'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
