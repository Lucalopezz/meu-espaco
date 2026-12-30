import {
  WORKOUT_SET_TYPES,
  WORKOUT_SET_TYPE_META,
  computeExerciseEffectiveSets,
  resolveExerciseSetBlocks,
  type Exercise,
  type MuscleGroup,
  type UpsertWorkoutLayerItemInput,
  type WorkoutPlan,
  type WorkoutSetBlock,
  type WorkoutSetType,
  type WorkoutVolumeLayer,
} from '@meu-espaco/shared';
import {
  ArrowDown,
  ArrowUp,
  Layers,
  ListOrdered,
  Minus,
  Plus,
  Search,
  SlidersHorizontal,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  applyDeltaToSetBlocks,
  buildEffectiveSessionsForPlan,
  formatSetBlocksRepRange,
  previewSessionWithDraftItems,
  resolveLayerTargetExercise,
} from '../../lib/workoutLayers';
import { Modal } from '../ui/Modal';

export interface SaveVolumeLayerPayload {
  layerId?: string;
  name: string;
  description: string;
  items: UpsertWorkoutLayerItemInput[];
}

interface DraftLayerItem {
  id?: string;
  sessionId: string;
  action: 'add_exercise' | 'add_sets';
  sessionExerciseId: string | null;
  exerciseId: string | null;
  setsDelta: number;
  repRange: string;
  setBlocks?: WorkoutSetBlock[];
  baseLoadKg: number | null;
  restSeconds: number;
  notes: string;
  insertPosition: number | null;
}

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
 * Constrói cada nova camada cumulativamente sobre a camada imediatamente anterior
 * e permite escolher a posição exata de inserção de novos exercícios na sessão.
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
  const isEdit = Boolean(layer);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<DraftLayerItem[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('');
  const [saving, setSaving] = useState(false);

  const exerciseMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);
  const muscleMap = useMemo(() => new Map(muscles.map((m) => [m.id, m.name])), [muscles]);

  // Identifica a camada imediatamente anterior para empilhar ajustes cumulativamente (Camada 2 → Camada 3...).
  const previousLayer = useMemo(() => {
    if (!plan) return null;
    const sorted = [...plan.layers].sort((a, b) => a.sortOrder - b.sortOrder);
    if (!layer) {
      return sorted[sorted.length - 1] ?? null;
    }
    const idx = sorted.findIndex((l) => l.id === layer.id);
    return idx > 0 ? sorted[idx - 1] : null;
  }, [plan, layer]);

  const previousEffectiveSessions = useMemo(
    () => (plan ? buildEffectiveSessionsForPlan(plan, previousLayer?.id ?? null) : []),
    [plan, previousLayer]
  );

  const previousSessionMap = useMemo(
    () => new Map(previousEffectiveSessions.map((s) => [s.id, s])),
    [previousEffectiveSessions]
  );

  useEffect(() => {
    if (!open || !plan) return;
    setSearch('');
    setMuscleFilter('');
    setSelectedSessionId(plan.sessions[0]?.id ?? '');
    if (layer) {
      setName(layer.name);
      setDescription(layer.description || '');
      setItems(
        layer.items.map((i) => ({
          id: i.id,
          sessionId: i.sessionId,
          action: i.action,
          sessionExerciseId: i.sessionExerciseId,
          exerciseId: i.exerciseId,
          setsDelta: i.setsDelta,
          repRange: i.repRange,
          setBlocks:
            i.action === 'add_exercise'
              ? i.setBlocks && i.setBlocks.length > 0
                ? i.setBlocks.map((b) => ({ ...b }))
                : [
                    {
                      type: 'work_set',
                      sets: Math.max(1, i.setsDelta),
                      repRange: i.repRange || '8-12',
                      volumeFactor: 1,
                    },
                  ]
              : i.setBlocks && i.setBlocks.length > 0
                ? i.setBlocks.map((b) => ({ ...b }))
                : undefined,
          baseLoadKg: i.baseLoadKg,
          restSeconds: i.restSeconds,
          notes: i.notes || '',
          insertPosition: i.insertPosition ?? null,
        }))
      );
    } else {
      const nextNum = plan.layers.length + 2;
      setName(`Camada ${nextNum} — +Volume`);
      setDescription('');
      setItems([]);
    }
  }, [open, plan, layer]);

  const activePrevSession = useMemo(
    () =>
      previousEffectiveSessions.find((s) => s.id === selectedSessionId) ??
      previousEffectiveSessions[0] ??
      null,
    [previousEffectiveSessions, selectedSessionId]
  );

  const sessionPreview = useMemo(
    () =>
      activePrevSession
        ? previewSessionWithDraftItems(activePrevSession, items, name, exerciseMap)
        : [],
    [activePrevSession, items, name, exerciseMap]
  );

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
      .slice(0, 20);
  }, [exercises, search, muscleFilter, muscleMap]);

  if (!plan) return null;

  const previousLayerLabel = previousLayer ? previousLayer.name : 'Camada 1 — Base';

  const orphanedIndices = items
    .map((item, idx) => {
      if (item.action !== 'add_sets') return -1;
      const prevSession = previousSessionMap.get(item.sessionId);
      const resolved = resolveLayerTargetExercise(prevSession, item, exerciseMap);
      return resolved.isOrphaned ? idx : -1;
    })
    .filter((idx) => idx !== -1);

  const removeOrphanedItems = () => {
    const orphanSet = new Set(orphanedIndices);
    setItems((prev) => prev.filter((_, idx) => !orphanSet.has(idx)));
  };

  const addSetsAdjustment = (sessionId: string, sessionExerciseId: string, exerciseId: string) => {
    const existingIdx = items.findIndex(
      (i) =>
        i.action === 'add_sets' &&
        i.sessionId === sessionId &&
        (i.sessionExerciseId === sessionExerciseId ||
          (i.exerciseId !== null && i.exerciseId === exerciseId))
    );
    if (existingIdx !== -1) {
      setItems((prev) =>
        prev.map((x, idx) =>
          idx === existingIdx
            ? { ...x, sessionExerciseId, exerciseId, setsDelta: x.setsDelta + 1 }
            : x
        )
      );
      return;
    }
    setItems((prev) => [
      ...prev,
      {
        sessionId,
        action: 'add_sets',
        sessionExerciseId,
        exerciseId,
        setsDelta: 1,
        repRange: '8-12',
        baseLoadKg: null,
        restSeconds: 90,
        notes: '',
        insertPosition: null,
      },
    ]);
  };

  const addExtraExercise = (ex: Exercise) => {
    if (!activePrevSession) return;
    const defaultSets = ex.defaultSets || 2;
    const defaultRep = ex.repRange || '8-12';
    setItems((prev) => [
      ...prev,
      {
        sessionId: activePrevSession.id,
        action: 'add_exercise',
        sessionExerciseId: null,
        exerciseId: ex.id,
        setsDelta: defaultSets,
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
        restSeconds: 90,
        notes: '',
        insertPosition: null,
      },
    ]);
  };

  const moveItemPosition = (idx: number, direction: -1 | 1, maxPos: number) => {
    setItems((prev) =>
      prev.map((x, i) => {
        if (i !== idx || x.action !== 'add_exercise') return x;
        const currentPos = x.insertPosition === null ? maxPos : x.insertPosition;
        const nextPos = Math.max(0, Math.min(maxPos, currentPos + direction));
        return { ...x, insertPosition: nextPos >= maxPos ? null : nextPos };
      })
    );
  };

  /**
   * Atualiza a lista de blocos de série (`setBlocks`) de um item da camada
   * (seja `add_exercise` ou `add_sets` em modo de personalização de blocos).
   */
  const syncItemSetBlocks = (idx: number, nextBlocks: WorkoutSetBlock[], baseRawSets?: number) => {
    const safeBlocks =
      nextBlocks.length > 0
        ? nextBlocks
        : [{ type: 'work_set' as const, sets: 1, repRange: '8-12', volumeFactor: 1 }];
    const totalRaw = safeBlocks.reduce((acc, b) => acc + b.sets, 0);
    const nextRep = formatSetBlocksRepRange(safeBlocks);
    setItems((prev) =>
      prev.map((x, i) => {
        if (i !== idx) return x;
        return {
          ...x,
          setBlocks: safeBlocks,
          repRange: nextRep,
          setsDelta:
            x.action === 'add_exercise'
              ? Math.max(1, totalRaw)
              : Math.max(-10, Math.min(20, totalRaw - (baseRawSets ?? totalRaw))),
        };
      })
    );
  };

  /**
   * Ativa o modo de personalização de blocos/técnicas em um ajuste `add_sets`,
   * partindo dos blocos atuais do exercício na camada anterior (com o delta atual aplicado).
   */
  const enableCustomBlocksOnItem = (
    idx: number,
    inheritedBlocks: WorkoutSetBlock[],
    currentDelta: number,
    baseRawSets: number
  ) => {
    const seeded = applyDeltaToSetBlocks(inheritedBlocks, currentDelta);
    syncItemSetBlocks(idx, seeded, baseRawSets);
  };

  /**
   * Retorna um ajuste `add_sets` para o modo simples de delta (±N séries).
   */
  const disableCustomBlocksOnItem = (idx: number) => {
    setItems((prev) =>
      prev.map((x, i) =>
        i === idx && x.action === 'add_sets'
          ? { ...x, setBlocks: undefined, setsDelta: x.setsDelta === 0 ? 1 : x.setsDelta }
          : x
      )
    );
  };

  /**
   * Altera o tipo de série de um bloco específico dentro de um item da camada,
   * ajustando automaticamente a equivalência padrão e a faixa de repetições sugerida.
   */
  const handleItemBlockTypeChange = (
    idx: number,
    blockIdx: number,
    nextType: WorkoutSetType,
    baseRawSets?: number
  ) => {
    const item = items[idx];
    if (!item?.setBlocks) return;
    const nextBlocks = item.setBlocks.map((b, bIdx) => {
      if (bIdx !== blockIdx) return b;
      const prevMeta = WORKOUT_SET_TYPE_META[b.type];
      const nextMeta = WORKOUT_SET_TYPE_META[nextType];
      const shouldSuggestRep =
        !b.repRange.trim() ||
        b.repRange === prevMeta.defaultRepRange ||
        b.repRange === '8-12' ||
        b.repRange === '6-10';
      return {
        ...b,
        type: nextType,
        volumeFactor: nextMeta.defaultVolumeFactor,
        repRange: shouldSuggestRep ? nextMeta.defaultRepRange : b.repRange,
      };
    });
    syncItemSetBlocks(idx, nextBlocks, baseRawSets);
  };

  /**
   * Adiciona um novo bloco de técnica (ex.: Rest-Pause, Muscle Round, Back-off) ao item da camada.
   */
  const addBlockToItem = (idx: number, baseRawSets?: number) => {
    const item = items[idx];
    if (!item?.setBlocks) return;
    const hasTopSet = item.setBlocks.some((b) => b.type === 'top_set');
    const suggestedType: WorkoutSetType = hasTopSet ? 'back_off' : 'rest_pause';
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
    syncItemSetBlocks(idx, nextBlocks, baseRawSets);
  };

  /**
   * Incrementa ou decrementa o delta de séries (±1) em modo delta, pulando o zero
   * nos cliques dos botões para facilitar alternar entre +1 e -1.
   */
  const stepSetsDelta = (idx: number, step: -1 | 1, minAllowedDelta: number) => {
    setItems((prev) =>
      prev.map((x, i) => {
        if (i !== idx || x.action !== 'add_sets') return x;
        let next = x.setsDelta + step;
        if (next === 0) next = step;
        next = Math.max(minAllowedDelta, Math.min(15, next));
        return { ...x, setsDelta: next };
      })
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave({
        layerId: layer?.id,
        name: name.trim(),
        description: description.trim(),
        items,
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
      title={isEdit ? `Editar camada — ${layer?.name}` : 'Nova camada de volume'}
      subtitle="Camadas escalam cumulativamente sobre a camada anterior, somando séries ou inserindo exercícios na posição desejada."
      maxWidth="max-w-3xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--primary)]/30 bg-[var(--primary-soft)]/50 px-3.5 py-2 text-xs">
          <div className="flex items-center gap-2 text-[var(--text)]">
            <Layers className="h-4 w-4 shrink-0 text-[var(--primary)]" />
            <span>
              Construindo sobre: <strong>{previousLayerLabel}</strong>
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
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Camada 2 — +Volume Costas"
              className="min-h-[42px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-[var(--text-secondary)]">
            <span>Descrição / objetivo</span>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex.: +1 exercício de dorsal e +1 série nos isoladores"
              className="min-h-[42px] rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--text)]"
            />
          </label>
        </div>

        {/* Ajustes configurados nesta camada */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              <Layers className="h-3.5 w-3.5 text-[var(--primary)]" />
              <span>Ajustes desta camada ({items.length})</span>
            </h4>
          </div>

          {items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border)] p-4 text-center text-xs text-[var(--text-muted)]">
              Escolha uma sessão abaixo para adicionar séries extras sobre {previousLayerLabel} ou
              incluir novos exercícios na ordem que preferir.
            </div>
          ) : (
            <div className="space-y-2">
              {items.map((item, idx) => {
                const prevSession = previousSessionMap.get(item.sessionId);
                const resolvedAddSets =
                  item.action === 'add_sets'
                    ? resolveLayerTargetExercise(prevSession, item, exerciseMap)
                    : null;
                const prevEx = resolvedAddSets?.targetExercise ?? null;
                const extraEx =
                  item.action === 'add_exercise' && item.exerciseId
                    ? exerciseMap.get(item.exerciseId)
                    : null;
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
                const addExBlocks =
                  item.action === 'add_exercise'
                    ? item.setBlocks && item.setBlocks.length > 0
                      ? item.setBlocks
                      : [
                          {
                            type: 'work_set' as const,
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

                return (
                  <div
                    key={`${item.sessionId}-${item.action}-${idx}`}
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
                      <span
                        className={`rounded-md px-2 py-0.5 font-semibold ${
                          item.action === 'add_exercise'
                            ? 'bg-[var(--primary-soft)] text-[var(--primary)]'
                            : hasCustomBlocks
                              ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                              : item.setsDelta < 0
                                ? 'bg-[var(--warn-soft)] text-[var(--warn)]'
                                : 'bg-[var(--success-soft)] text-[var(--success)]'
                        }`}
                      >
                        {item.action === 'add_exercise'
                          ? '+ Exercício'
                          : hasCustomBlocks
                            ? 'Blocos / Técnica'
                            : item.setsDelta < 0
                              ? '− Séries'
                              : '+ Séries'}
                      </span>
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
                                    const nextSeId = e.target.value;
                                    const chosen = prevSession.exercises.find(
                                      (ex) => ex.id === nextSeId
                                    );
                                    if (!chosen) return;
                                    setItems((prev) =>
                                      prev.map((x, i) =>
                                        i === idx
                                          ? {
                                              ...x,
                                              sessionExerciseId: chosen.id,
                                              exerciseId: chosen.exerciseId,
                                            }
                                          : x
                                      )
                                    );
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
                                  {effDelta !== 0
                                    ? ` · ${effDelta > 0 ? `+${effDelta}s` : `${effDelta}s`}`
                                    : ''}
                                  )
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
                              onClick={() => stepSetsDelta(idx, -1, minAllowedDelta)}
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
                                const clamped = Math.max(
                                  minAllowedDelta,
                                  Math.min(15, Math.trunc(parsed))
                                );
                                setItems((prev) =>
                                  prev.map((x, i) =>
                                    i === idx ? { ...x, setsDelta: clamped } : x
                                  )
                                );
                              }}
                              aria-label="Delta de séries"
                              className="w-11 bg-transparent py-1 text-center text-xs font-semibold tabular-nums text-[var(--text)] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => stepSetsDelta(idx, 1, minAllowedDelta)}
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
                              onClick={() =>
                                enableCustomBlocksOnItem(
                                  idx,
                                  inheritedBlocks,
                                  item.setsDelta,
                                  prevEx.sets
                                )
                              }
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
                            onClick={() => addBlockToItem(idx, prevEx?.sets)}
                            className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--primary)]/40 bg-[var(--primary-soft)]/50 px-2 text-[11px] font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                            <span>Tipo</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => disableCustomBlocksOnItem(idx)}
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
                            onClick={() => addBlockToItem(idx)}
                            className="inline-flex h-7 items-center gap-1 rounded-lg border border-[var(--primary)]/40 bg-[var(--primary-soft)]/50 px-2 text-[11px] font-semibold text-[var(--primary)] hover:bg-[var(--primary-soft)] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                            <span>Tipo</span>
                          </button>
                          <label className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                            <span>Posição</span>
                            <select
                              value={
                                item.insertPosition === null ? 'end' : String(item.insertPosition)
                              }
                              onChange={(e) => {
                                const val = e.target.value;
                                setItems((prev) =>
                                  prev.map((x, i) =>
                                    i === idx
                                      ? {
                                          ...x,
                                          insertPosition: val === 'end' ? null : Number(val),
                                        }
                                      : x
                                  )
                                );
                              }}
                              className="max-w-[165px] rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] px-1.5 py-1 text-xs font-medium text-[var(--text)]"
                            >
                              <option value="0">1º (início da sessão)</option>
                              {(prevSession?.exercises ?? []).map((ex, exIdx) => (
                                <option key={ex.id} value={String(exIdx + 1)}>
                                  {exIdx + 2}º (após{' '}
                                  {ex.exercise?.name ??
                                    exerciseMap.get(ex.exerciseId)?.name ??
                                    ex.exerciseId}
                                  )
                                </option>
                              ))}
                              <option value="end">No final ({prevCount + 1}º)</option>
                            </select>
                          </label>
                          <button
                            type="button"
                            onClick={() => moveItemPosition(idx, -1, prevCount)}
                            title="Subir posição na sessão"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)] cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveItemPosition(idx, 1, prevCount)}
                            title="Descer posição na sessão"
                            className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text)] cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((_, i) => i !== idx))}
                        className="rounded-lg p-1.5 text-[var(--danger)] hover:bg-[var(--danger-soft)] cursor-pointer"
                        title="Remover ajuste"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Editor multi-bloco de tipos de série (para add_exercise ou add_sets personalizado) */}
                    {(hasCustomBlocks || item.action === 'add_exercise') && (
                      <div className="space-y-1.5 border-t border-[var(--border-light)] pt-2">
                        {(hasCustomBlocks ? item.setBlocks! : addExBlocks).map((block, bIdx, allBlocks) => {
                          const blockEff = Math.round(block.sets * block.volumeFactor * 100) / 100;
                          return (
                            <div
                              key={`${idx}-blk-${bIdx}`}
                              className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[var(--bg-subtle)]/70 px-2 py-1.5"
                            >
                              <select
                                value={block.type}
                                onChange={(e) =>
                                  handleItemBlockTypeChange(
                                    idx,
                                    bIdx,
                                    e.target.value as WorkoutSetType,
                                    prevEx?.sets
                                  )
                                }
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
                                    const nextSets = Math.max(1, Math.min(30, Number(e.target.value) || 1));
                                    const updated = allBlocks.map((b, i) =>
                                      i === bIdx ? { ...b, sets: nextSets } : b
                                    );
                                    syncItemSetBlocks(idx, updated, prevEx?.sets);
                                  }}
                                  className="w-12 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-1.5 py-1 text-center text-xs font-semibold text-[var(--text)]"
                                />
                              </label>

                              <label className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                                <span>Reps</span>
                                <input
                                  type="text"
                                  value={block.repRange}
                                  onChange={(e) => {
                                    const updated = allBlocks.map((b, i) =>
                                      i === bIdx ? { ...b, repRange: e.target.value } : b
                                    );
                                    syncItemSetBlocks(idx, updated, prevEx?.sets);
                                  }}
                                  className="w-24 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-1.5 py-1 text-center text-xs text-[var(--text)]"
                                />
                              </label>

                              <label className="flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                                <span>Equiv.</span>
                                <input
                                  type="number"
                                  min={0.25}
                                  max={4}
                                  step={0.25}
                                  value={block.volumeFactor}
                                  onChange={(e) => {
                                    const val = Math.max(0.25, Math.min(4, Number(e.target.value) || 1));
                                    const updated = allBlocks.map((b, i) =>
                                      i === bIdx ? { ...b, volumeFactor: val } : b
                                    );
                                    syncItemSetBlocks(idx, updated, prevEx?.sets);
                                  }}
                                  className="w-14 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-1.5 py-1 text-center text-xs font-semibold text-[var(--text)]"
                                />
                                <span>×</span>
                              </label>

                              {block.volumeFactor !== 1 && (
                                <span className="rounded-md bg-[var(--warn-soft)] px-1.5 py-0.5 text-[10.5px] font-bold tabular-nums text-[var(--warn)]">
                                  = {blockEff}s
                                </span>
                              )}

                              {allBlocks.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const updated = allBlocks.filter((_, i) => i !== bIdx);
                                    syncItemSetBlocks(idx, updated, prevEx?.sets);
                                  }}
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
                    )}
                  </div>
                );
              })}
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
              value={activePrevSession?.id ?? ''}
              onChange={(e) => setSelectedSessionId(e.target.value)}
              className="min-h-[36px] rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold text-[var(--text)]"
            >
              {previousEffectiveSessions.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.exercises.length} exerc. · {s.effectiveTotalSets}s)
                </option>
              ))}
            </select>
          </div>

          {activePrevSession && activePrevSession.exercises.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                1. Ajustar séries ou técnicas em exercício já presente em {activePrevSession.name} (
                {previousLayerLabel})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {activePrevSession.exercises.map((ex, exIdx) => (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => addSetsAdjustment(activePrevSession.id, ex.id, ex.exerciseId)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] px-2.5 py-1 text-xs font-medium text-[var(--text)] hover:border-[var(--success)] hover:text-[var(--success)] cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    <span className="text-[10.5px] text-[var(--text-muted)]">{exIdx + 1}.</span>
                    <span>{ex.exercise?.name ?? ex.exerciseId}</span>
                    <span className="text-[10.5px] font-semibold text-[var(--primary)]">
                      ({ex.sets}s)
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

          <div className="space-y-2 border-t border-[var(--border-light)] pt-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              2. Adicionar exercício extra na sessão {activePrevSession?.name ?? ''}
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

            <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
              {filteredCatalog.map((ex) => (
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
                    onClick={() => addExtraExercise(ex)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[var(--primary-soft)] px-2 py-1 text-[11px] font-semibold text-[var(--primary)] hover:bg-[var(--primary)] hover:text-white cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                    Adicionar
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Prévia ao vivo da ordem final da sessão */}
          {activePrevSession && sessionPreview.length > 0 && (
            <div className="space-y-1.5 border-t border-[var(--border-light)] pt-2.5">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                <ListOrdered className="h-3.5 w-3.5 text-[var(--primary)]" />
                <span>
                  Prévia da ordem final em {activePrevSession.name} (
                  {Math.round(sessionPreview.reduce((s, e) => s + e.effectiveSets, 0) * 100) / 100}{' '}
                  séries válidas)
                </span>
              </div>
              <ol className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {sessionPreview.map((ex, i) => (
                  <li
                    key={`${ex.key}-${i}`}
                    className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs ${
                      ex.fromCurrentLayer
                        ? 'border border-[var(--primary)]/40 bg-[var(--primary-soft)]/60'
                        : ex.setsDeltaInCurrentLayer !== 0
                          ? 'border border-[var(--success)]/40 bg-[var(--success-soft)]/50'
                          : 'bg-[var(--bg-elevated)]'
                    }`}
                  >
                    <span className="min-w-0 truncate font-medium text-[var(--text)]">
                      <span className="mr-1 font-mono text-[11px] text-[var(--text-muted)]">
                        {i + 1}.
                      </span>
                      {ex.name}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-[var(--text-secondary)]">
                      {ex.effectiveSets}s ({ex.repRange})
                      {ex.fromCurrentLayer && (
                        <span className="ml-1 text-[var(--primary)]">novo</span>
                      )}
                      {!ex.fromCurrentLayer && ex.setsDeltaInCurrentLayer !== 0 && (
                        <span className="ml-1 text-[var(--success)]">
                          {ex.setsDeltaInCurrentLayer > 0
                            ? `+${ex.setsDeltaInCurrentLayer}s`
                            : `${ex.setsDeltaInCurrentLayer}s`}
                        </span>
                      )}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {orphanedIndices.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--warn)]/60 bg-[var(--warn-soft)]/50 px-3.5 py-2.5 text-xs text-[var(--warn)]">
            <span>
              <strong>
                {orphanedIndices.length}{' '}
                {orphanedIndices.length === 1 ? 'ajuste órfão' : 'ajustes órfãos'}
              </strong>{' '}
              sem exercício vinculado na sessão. Revincule acima ou remova para poder salvar a
              camada.
            </span>
            <button
              type="button"
              onClick={removeOrphanedItems}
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
              disabled={saving || orphanedIndices.length > 0}
              className="min-h-[40px] rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--primary-hover)] disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Salvando...' : 'Salvar camada'}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
