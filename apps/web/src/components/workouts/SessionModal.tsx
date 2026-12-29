import {
  WORKOUT_SET_TYPES,
  WORKOUT_SET_TYPE_META,
  computeExerciseEffectiveSets,
  resolveExerciseSetBlocks,
  type Exercise,
  type MuscleGroup,
  type WorkoutSession,
  type WorkoutSetBlock,
  type WorkoutSetType,
} from '@meu-espaco/shared';
import { ArrowDown, ArrowUp, Plus, Search, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Modal } from '../ui/Modal';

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
 * Sincroniza `sets` (bruto) e `repRange` de um rascunho de exercício a partir dos
 * seus blocos de série (`setBlocks`).
 */
function syncDraftFromBlocks(
  item: DraftSessionExercise,
  setBlocks: WorkoutSetBlock[]
): DraftSessionExercise {
  const safeBlocks =
    setBlocks.length > 0
      ? setBlocks
      : [{ type: 'work_set' as const, sets: 1, repRange: '8-12', volumeFactor: 1 }];
  const rawSets = safeBlocks.reduce((acc, b) => acc + b.sets, 0);
  const repRange =
    safeBlocks.length === 1
      ? safeBlocks[0].repRange
      : safeBlocks
          .map((b) => `${b.sets}× ${WORKOUT_SET_TYPE_META[b.type].shortLabel}`)
          .join(' + ');
  return {
    ...item,
    setBlocks: safeBlocks,
    sets: rawSets,
    repRange,
  };
}

/**
 * Modal de criação e edição de uma sessão de treino, permitindo adicionar exercícios
 * (padrão Work-set 1.0×), escolher técnicas de intensidade, ajustar o fator de
 * equivalência em séries válidas e combinar múltiplos tipos de série no mesmo exercício.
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
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('');
  const [saving, setSaving] = useState(false);

  const exerciseMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);
  const muscleMap = useMemo(() => new Map(muscles.map((m) => [m.id, m.name])), [muscles]);

  useEffect(() => {
    if (!open) return;
    setSearch('');
    setMuscleFilter('');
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

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exercises
      .filter((e) => {
        if (muscleFilter && e.primaryMuscleId !== muscleFilter) return false;
        if (!q) return true;
        return (
          e.name.toLowerCase().includes(q) ||
          e.equipment.toLowerCase().includes(q) ||
          (muscleMap.get(e.primaryMuscleId) || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 30);
  }, [exercises, search, muscleFilter, muscleMap]);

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
        setBlocks: [
          {
            type: 'work_set',
            sets: defaultSets,
            repRange: defaultRep,
            volumeFactor: 1,
          },
        ],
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

  const updateSetBlock = (
    exIdx: number,
    blockIdx: number,
    patch: Partial<WorkoutSetBlock>
  ) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== exIdx) return item;
        const nextBlocks = item.setBlocks.map((block, bIdx) => {
          if (bIdx !== blockIdx) return block;
          return { ...block, ...patch };
        });
        return syncDraftFromBlocks(item, nextBlocks);
      })
    );
  };

  const handleSetTypeChange = (exIdx: number, blockIdx: number, nextType: WorkoutSetType) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== exIdx) return item;
        const nextBlocks = item.setBlocks.map((block, bIdx) => {
          if (bIdx !== blockIdx) return block;
          const prevMeta = WORKOUT_SET_TYPE_META[block.type];
          const nextMeta = WORKOUT_SET_TYPE_META[nextType];
          const shouldSuggestRep =
            !block.repRange.trim() ||
            block.repRange === prevMeta.defaultRepRange ||
            block.repRange === '8-12' ||
            block.repRange === '6-10';
          return {
            ...block,
            type: nextType,
            volumeFactor: nextMeta.defaultVolumeFactor,
            repRange: shouldSuggestRep ? nextMeta.defaultRepRange : block.repRange,
          };
        });
        return syncDraftFromBlocks(item, nextBlocks);
      })
    );
  };

  const addSetBlock = (exIdx: number) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== exIdx) return item;
        const hasTopSet = item.setBlocks.some((b) => b.type === 'top_set');
        const suggestedType: WorkoutSetType = hasTopSet ? 'back_off' : 'muscle_round';
        const meta = WORKOUT_SET_TYPE_META[suggestedType];
        const nextBlocks: WorkoutSetBlock[] = [
          ...item.setBlocks,
          {
            type: suggestedType,
            sets: 1,
            repRange: meta.defaultRepRange,
            volumeFactor: meta.defaultVolumeFactor,
          },
        ];
        return syncDraftFromBlocks(item, nextBlocks);
      })
    );
  };

  const removeSetBlock = (exIdx: number, blockIdx: number) => {
    setItems((prev) =>
      prev.map((item, i) => {
        if (i !== exIdx || item.setBlocks.length <= 1) return item;
        const nextBlocks = item.setBlocks.filter((_, bIdx) => bIdx !== blockIdx);
        return syncDraftFromBlocks(item, nextBlocks);
      })
    );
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

        {/* Selected Exercises */}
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
                const effSets = computeExerciseEffectiveSets(item);
                return (
                  <div
                    key={`${item.id ?? item.exerciseId}-${idx}`}
                    className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3 text-xs"
                  >
                    {/* Cabeçalho do exercício */}
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex flex-col gap-0.5">
                        <button
                          type="button"
                          onClick={() => moveItem(idx, -1)}
                          disabled={idx === 0}
                          className="text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-25 cursor-pointer"
                          title="Mover para cima"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveItem(idx, 1)}
                          disabled={idx === items.length - 1}
                          className="text-[var(--text-muted)] hover:text-[var(--text)] disabled:opacity-25 cursor-pointer"
                          title="Mover para baixo"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>

                      <div className="min-w-[150px] flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-semibold text-[var(--text)]">
                            {idx + 1}. {ex?.name ?? item.exerciseId}
                          </span>
                          <span className="rounded-md bg-[var(--primary-soft)] px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums text-[var(--primary)]">
                            {effSets} {effSets === 1 ? 'série válida' : 'séries válidas'}
                          </span>
                        </div>
                        <div className="text-[10.5px] text-[var(--text-muted)]">
                          {ex ? muscleMap.get(ex.primaryMuscleId) : ''}
                        </div>
                      </div>

                      <label className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                        <span>Carga</span>
                        <input
                          type="number"
                          min={0}
                          step={0.5}
                          placeholder="kg"
                          value={item.baseLoadKg ?? ''}
                          onChange={(e) =>
                            setItems((prev) =>
                              prev.map((x, i) =>
                                i === idx
                                  ? {
                                      ...x,
                                      baseLoadKg:
                                        e.target.value === '' ? null : Number(e.target.value),
                                    }
                                  : x
                              )
                            )
                          }
                          className="w-16 rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-1 text-center text-xs text-[var(--text)]"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => addSetBlock(idx)}
                        className="inline-flex items-center gap-1 rounded-lg border border-dashed border-[var(--border)] px-2 py-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:border-[var(--primary)] hover:text-[var(--primary)] cursor-pointer"
                        title="Adicionar outro tipo de série neste exercício (ex.: Back-off ou Muscle Round)"
                      >
                        <Plus className="h-3 w-3" />
                        <span>Tipo</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded-lg p-1 text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                        title="Remover exercício"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Blocos de série do exercício */}
                    <div className="space-y-1.5 pl-4">
                      {item.setBlocks.map((block, bIdx) => {
                        const meta = WORKOUT_SET_TYPE_META[block.type];
                        const blockEff = Math.round(block.sets * block.volumeFactor * 100) / 100;
                        return (
                          <div
                            key={`${bIdx}-${block.type}`}
                            className="flex flex-wrap items-center gap-2 rounded-lg border border-[var(--border-light)] bg-[var(--bg-subtle)]/70 px-2.5 py-1.5"
                          >
                            <select
                              value={block.type}
                              onChange={(e) =>
                                handleSetTypeChange(idx, bIdx, e.target.value as WorkoutSetType)
                              }
                              title={meta.description}
                              className="min-w-[125px] rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs font-semibold text-[var(--text)] cursor-pointer"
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
                                max={20}
                                value={block.sets}
                                onChange={(e) =>
                                  updateSetBlock(idx, bIdx, {
                                    sets: Math.max(1, Number(e.target.value) || 1),
                                  })
                                }
                                className="w-12 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-1.5 py-1 text-center text-xs font-semibold tabular-nums text-[var(--text)]"
                              />
                            </label>

                            <label className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                              <span>Reps</span>
                              <input
                                type="text"
                                value={block.repRange}
                                onChange={(e) =>
                                  updateSetBlock(idx, bIdx, { repRange: e.target.value })
                                }
                                className="w-24 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-center text-xs text-[var(--text)]"
                              />
                            </label>

                            <label
                              className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)]"
                              title="Fator de equivalência em séries válidas (ex.: 2 = vale por 2 séries válidas)"
                            >
                              <span>Equiv.</span>
                              <input
                                type="number"
                                min={0.25}
                                max={5}
                                step={0.25}
                                value={block.volumeFactor}
                                onChange={(e) => {
                                  const v = Number(e.target.value);
                                  if (v >= 0.25 && v <= 5) {
                                    updateSetBlock(idx, bIdx, { volumeFactor: v });
                                  }
                                }}
                                className="w-14 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-1.5 py-1 text-center text-xs font-semibold tabular-nums text-[var(--text)]"
                              />
                              <span>×</span>
                            </label>

                            {block.volumeFactor !== 1 && (
                              <span className="rounded-md bg-[var(--warn-soft)] px-1.5 py-0.5 text-[10.5px] font-semibold tabular-nums text-[var(--warn)]">
                                = {blockEff}s
                              </span>
                            )}

                            {item.setBlocks.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeSetBlock(idx, bIdx)}
                                className="ml-auto flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)] cursor-pointer"
                                title="Remover bloco de série"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Observações opcionais */}
                    <div className="pl-4">
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) =>
                          setItems((prev) =>
                            prev.map((x, i) => (i === idx ? { ...x, notes: e.target.value } : x))
                          )
                        }
                        placeholder="Observações (ex.: RIR 1/0, cadência, observações de execução)..."
                        className="w-full rounded-lg border border-[var(--border-light)] bg-[var(--bg-subtle)]/40 px-2.5 py-1 text-[11.5px] text-[var(--text-secondary)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Quick Exercise Picker */}
        <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] p-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[180px] flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[var(--text-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar exercício para adicionar..."
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] py-1.5 pr-3 pl-8 text-xs text-[var(--text)] focus:border-[var(--primary)] focus:outline-none"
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

          <div className="max-h-44 space-y-1 overflow-y-auto pr-1">
            {filteredCatalog.map((ex) => (
              <div
                key={ex.id}
                className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-elevated)] px-2.5 py-1.5 text-xs hover:bg-[var(--bg-hover)]"
              >
                <div className="min-w-0">
                  <span className="font-medium text-[var(--text)]">{ex.name}</span>
                  <span className="ml-2 text-[10.5px] text-[var(--text-muted)]">
                    {muscleMap.get(ex.primaryMuscleId)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => addExercise(ex)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[var(--primary-soft)] px-2 py-1 text-[11px] font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  Adicionar
                </button>
              </div>
            ))}
          </div>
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
