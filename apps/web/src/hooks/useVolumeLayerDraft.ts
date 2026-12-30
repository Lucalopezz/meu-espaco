import type {
  Exercise,
  UpsertWorkoutLayerItemInput,
  WorkoutPlan,
  WorkoutSetBlock,
  WorkoutVolumeLayer,
} from '@meu-espaco/shared';
import { useEffect, useMemo, useState } from 'react';
import {
  buildEffectiveSessionsForPlan,
  previewSessionWithDraftItems,
  resolveLayerTargetExercise,
} from '../lib/workoutLayers';
import {
  appendSuggestedSetBlock,
  applyDeltaToSetBlocks,
  ensureNonEmptySetBlocks,
  formatSetBlocksRepRange,
} from '../lib/workoutSetBlocks';

export interface SaveVolumeLayerPayload {
  layerId?: string;
  name: string;
  description: string;
  items: UpsertWorkoutLayerItemInput[];
}

export interface DraftLayerItem {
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

export interface UseVolumeLayerDraftOptions {
  open: boolean;
  plan: WorkoutPlan | null;
  layer: WorkoutVolumeLayer | null;
  exercises: Exercise[];
  onSave: (payload: SaveVolumeLayerPayload) => Promise<void>;
  onClose: () => void;
}

/**
 * Custom hook que concentra o estado de rascunho, os cálculos derivados
 * (camada anterior, prévia da sessão e detecção de itens órfãos) e os handlers
 * de edição de `VolumeLayersModal`.
 */
export function useVolumeLayerDraft({
  open,
  plan,
  layer,
  exercises,
  onSave,
  onClose,
}: UseVolumeLayerDraftOptions) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<DraftLayerItem[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [saving, setSaving] = useState(false);

  const exerciseMap = useMemo(() => new Map(exercises.map((e) => [e.id, e])), [exercises]);

  const previousLayer = useMemo(() => {
    if (!plan) return null;
    const sorted = [...plan.layers].sort((a, b) => a.sortOrder - b.sortOrder);
    if (!layer) return sorted[sorted.length - 1] ?? null;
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

  const orphanedIndices = useMemo(
    () =>
      items
        .map((item, idx) => {
          if (item.action !== 'add_sets') return -1;
          const prevSession = previousSessionMap.get(item.sessionId);
          return resolveLayerTargetExercise(prevSession, item, exerciseMap).isOrphaned ? idx : -1;
        })
        .filter((idx) => idx !== -1),
    [items, previousSessionMap, exerciseMap]
  );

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
        setBlocks: [{ type: 'work_set', sets: defaultSets, repRange: defaultRep, volumeFactor: 1 }],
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

  const setItemInsertPosition = (idx: number, insertPosition: number | null) => {
    setItems((prev) => prev.map((x, i) => (i === idx ? { ...x, insertPosition } : x)));
  };

  const relinkItem = (idx: number, sessionExerciseId: string, exerciseId: string) => {
    setItems((prev) =>
      prev.map((x, i) => (i === idx ? { ...x, sessionExerciseId, exerciseId } : x))
    );
  };

  const syncItemSetBlocks = (idx: number, nextBlocks: WorkoutSetBlock[], baseRawSets?: number) => {
    const safeBlocks = ensureNonEmptySetBlocks(nextBlocks);
    const totalRaw = safeBlocks.reduce((acc, b) => acc + b.sets, 0);
    const nextRep = formatSetBlocksRepRange(safeBlocks);
    setItems((prev) =>
      prev.map((x, i) =>
        i === idx
          ? {
              ...x,
              setBlocks: safeBlocks,
              repRange: nextRep,
              setsDelta:
                x.action === 'add_exercise'
                  ? Math.max(1, totalRaw)
                  : Math.max(-10, Math.min(20, totalRaw - (baseRawSets ?? totalRaw))),
            }
          : x
      )
    );
  };

  const enableCustomBlocksOnItem = (
    idx: number,
    inheritedBlocks: WorkoutSetBlock[],
    currentDelta: number,
    baseRawSets: number
  ) => {
    syncItemSetBlocks(idx, applyDeltaToSetBlocks(inheritedBlocks, currentDelta), baseRawSets);
  };

  const disableCustomBlocksOnItem = (idx: number) => {
    setItems((prev) =>
      prev.map((x, i) =>
        i === idx && x.action === 'add_sets'
          ? { ...x, setBlocks: undefined, setsDelta: x.setsDelta === 0 ? 1 : x.setsDelta }
          : x
      )
    );
  };

  const addBlockToItem = (idx: number, baseRawSets?: number) => {
    const item = items[idx];
    if (!item?.setBlocks) return;
    syncItemSetBlocks(idx, appendSuggestedSetBlock(item.setBlocks, 'rest_pause'), baseRawSets);
  };

  const setItemDelta = (idx: number, delta: number) => {
    setItems((prev) => prev.map((x, i) => (i === idx ? { ...x, setsDelta: delta } : x)));
  };

  const stepSetsDelta = (idx: number, step: -1 | 1, minAllowedDelta: number) => {
    setItems((prev) =>
      prev.map((x, i) => {
        if (i !== idx || x.action !== 'add_sets') return x;
        let next = x.setsDelta + step;
        if (next === 0) next = step;
        return { ...x, setsDelta: Math.max(minAllowedDelta, Math.min(15, next)) };
      })
    );
  };

  const removeItem = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || orphanedIndices.length > 0) return;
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

  return {
    name,
    setName,
    description,
    setDescription,
    items,
    selectedSessionId,
    setSelectedSessionId,
    saving,
    exerciseMap,
    previousLayerLabel: previousLayer ? previousLayer.name : 'Camada 1 — Base',
    previousEffectiveSessions,
    previousSessionMap,
    activePrevSession,
    sessionPreview,
    orphanedIndices,
    removeOrphanedItems,
    addSetsAdjustment,
    addExtraExercise,
    moveItemPosition,
    setItemInsertPosition,
    relinkItem,
    syncItemSetBlocks,
    enableCustomBlocksOnItem,
    disableCustomBlocksOnItem,
    addBlockToItem,
    setItemDelta,
    stepSetsDelta,
    removeItem,
    handleSubmit,
  };
}
