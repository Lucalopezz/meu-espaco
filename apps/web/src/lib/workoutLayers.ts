import {
  WORKOUT_SET_TYPE_META,
  computeExerciseEffectiveSets,
  resolveExerciseSetBlocks,
  type Exercise,
  type UpsertWorkoutLayerItemInput,
  type WorkoutPlan,
  type WorkoutSession,
  type WorkoutSessionExercise,
  type WorkoutSetBlock,
} from '@meu-espaco/shared';
import { applyDeltaToSetBlocks, formatSetBlocksRepRange } from './workoutSetBlocks';

export { applyDeltaToSetBlocks, formatSetBlocksRepRange } from './workoutSetBlocks';
export { computePlanVolumeFromSessions } from './workoutVolumeCalc';

export interface EffectiveSessionExercise extends WorkoutSessionExercise {
  effectiveSets: number;
  baseSets: number;
  setsDeltaFromBase: number;
  addedByLayerName: string | null;
}

export interface EffectiveWorkoutSession extends Omit<WorkoutSession, 'exercises'> {
  exercises: EffectiveSessionExercise[];
  baseTotalSets: number;
  effectiveTotalSets: number;
}

export interface PreviewSessionExercise {
  key: string;
  exerciseId: string;
  name: string;
  sets: number;
  effectiveSets: number;
  repRange: string;
  setBlocks: WorkoutSetBlock[];
  fromCurrentLayer: boolean;
  setsDeltaInCurrentLayer: number;
  originLayerName: string | null;
}

export interface ResolvedLayerTargetExercise {
  targetExercise: EffectiveSessionExercise | null;
  exerciseName: string | null;
  isOrphaned: boolean;
}

/**
 * Arredonda um número para duas casas decimais, mantendo paridade com o servidor.
 */
function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Normaliza blocos de série de um item de camada em rascunho para cálculo de prévia.
 */
function resolveLayerItemBlocks(item: UpsertWorkoutLayerItemInput): WorkoutSetBlock[] {
  if (item.setBlocks && item.setBlocks.length > 0) {
    return item.setBlocks.map((b) => {
      const type = b.type ?? 'work_set';
      const meta = WORKOUT_SET_TYPE_META[type];
      return {
        type,
        sets: Math.max(1, b.sets ?? 1),
        repRange: b.repRange || meta.defaultRepRange,
        volumeFactor: b.volumeFactor ?? meta.defaultVolumeFactor,
      };
    });
  }
  return [
    {
      type: 'work_set',
      sets: Math.max(1, item.setsDelta ?? 2),
      repRange: item.repRange || '8-12',
      volumeFactor: 1,
    },
  ];
}

/**
 * Resolve o exercício alvo de um ajuste `+ Séries` (`add_sets`) a partir da sessão
 * acumulada da camada anterior, usando `sessionExerciseId` com fallback para `exerciseId`
 * na sessão e no catálogo para evitar rótulos genéricos.
 */
export function resolveLayerTargetExercise(
  previousSession: EffectiveWorkoutSession | undefined,
  item: Pick<UpsertWorkoutLayerItemInput, 'sessionExerciseId' | 'exerciseId'>,
  exerciseMap: Map<string, Exercise>
): ResolvedLayerTargetExercise {
  const bySessionExerciseId =
    item.sessionExerciseId && previousSession
      ? (previousSession.exercises.find((e) => e.id === item.sessionExerciseId) ?? null)
      : null;
  const byExerciseId =
    !bySessionExerciseId && item.exerciseId && previousSession
      ? (previousSession.exercises.find((e) => e.exerciseId === item.exerciseId) ?? null)
      : null;
  const targetExercise = bySessionExerciseId ?? byExerciseId;

  if (targetExercise) {
    const resolvedName =
      targetExercise.exercise?.name ??
      exerciseMap.get(targetExercise.exerciseId)?.name ??
      targetExercise.exerciseId;
    return { targetExercise, exerciseName: resolvedName, isOrphaned: false };
  }

  const catalogName = item.exerciseId ? (exerciseMap.get(item.exerciseId)?.name ?? null) : null;
  return { targetExercise: null, exerciseName: catalogName, isOrphaned: true };
}

/**
 * Aplica cumulativamente as camadas de volume de um plano até `targetLayerId`
 * (ou `plan.activeLayerId` por padrão), respeitando a posição de inserção
 * (`insertPosition`), os blocos de tipo de série e sua equivalência em séries válidas.
 */
export function buildEffectiveSessionsForPlan(
  plan: WorkoutPlan,
  targetLayerId: string | null = plan.activeLayerId
): EffectiveWorkoutSession[] {
  const sortedLayers = [...plan.layers].sort((a, b) => a.sortOrder - b.sortOrder);
  const targetIdx = targetLayerId
    ? sortedLayers.findIndex((l) => l.id === targetLayerId)
    : -1;
  const activeLayers = targetIdx >= 0 ? sortedLayers.slice(0, targetIdx + 1) : [];

  const sessions: EffectiveWorkoutSession[] = plan.sessions.map((s) => {
    const exercises: EffectiveSessionExercise[] = s.exercises.map((e) => {
      const setBlocks = resolveExerciseSetBlocks(e).map((b) => ({ ...b }));
      const effectiveSets = computeExerciseEffectiveSets({ ...e, setBlocks });
      return {
        ...e,
        setBlocks,
        effectiveSets,
        baseSets: effectiveSets,
        setsDeltaFromBase: 0,
        addedByLayerName: null,
      };
    });
    const baseTotalSets = round2(exercises.reduce((acc, e) => acc + e.effectiveSets, 0));
    return { ...s, baseTotalSets, effectiveTotalSets: baseTotalSets, exercises };
  });

  const sessionMap = new Map(sessions.map((s) => [s.id, s]));

  for (const layer of activeLayers) {
    for (const item of layer.items) {
      const session = sessionMap.get(item.sessionId);
      if (!session) continue;

      if (item.action === 'add_sets' && (item.sessionExerciseId || item.exerciseId)) {
        const target =
          (item.sessionExerciseId
            ? session.exercises.find((e) => e.id === item.sessionExerciseId)
            : undefined) ??
          (item.exerciseId
            ? session.exercises.find((e) => e.exerciseId === item.exerciseId)
            : undefined);
        if (target) {
          if (item.setBlocks && item.setBlocks.length > 0) {
            const overrideBlocks = item.setBlocks.map((b) => ({ ...b }));
            target.setBlocks = overrideBlocks;
            target.sets = overrideBlocks.reduce((acc, b) => acc + b.sets, 0);
            target.repRange = formatSetBlocksRepRange(overrideBlocks);
          } else {
            const nextBlocks = applyDeltaToSetBlocks(
              resolveExerciseSetBlocks(target),
              item.setsDelta
            );
            target.setBlocks = nextBlocks;
            target.sets = nextBlocks.reduce((acc, b) => acc + b.sets, 0);
            if (nextBlocks.length > 1 || target.repRange.includes('+')) {
              target.repRange = formatSetBlocksRepRange(nextBlocks);
            }
          }
          target.effectiveSets = computeExerciseEffectiveSets(target);
          target.setsDeltaFromBase = round2(target.effectiveSets - target.baseSets);
        }
      } else if (item.action === 'add_exercise' && item.exerciseId) {
        const itemBlocks =
          item.setBlocks && item.setBlocks.length > 0
            ? item.setBlocks.map((b) => ({ ...b }))
            : [
                {
                  type: 'work_set' as const,
                  sets: Math.max(1, item.setsDelta),
                  repRange: item.repRange || '8-12',
                  volumeFactor: 1,
                },
              ];
        const rawSets = itemBlocks.reduce((acc, b) => acc + b.sets, 0);
        const effSets = computeExerciseEffectiveSets({
          sets: rawSets,
          repRange: item.repRange || itemBlocks[0].repRange,
          setBlocks: itemBlocks,
        });
        const added: EffectiveSessionExercise = {
          id: item.id,
          exerciseId: item.exerciseId,
          sets: Math.max(1, rawSets),
          repRange: item.repRange || itemBlocks[0].repRange || '8-12',
          setBlocks: itemBlocks,
          baseLoadKg: item.baseLoadKg ?? null,
          restSeconds: item.restSeconds ?? 90,
          notes: item.notes,
          sortOrder: session.exercises.length,
          exercise: item.exercise,
          effectiveSets: effSets,
          baseSets: 0,
          setsDeltaFromBase: effSets,
          addedByLayerName: layer.name,
        };
        if (item.insertPosition !== null && item.insertPosition !== undefined) {
          const pos = Math.max(0, Math.min(session.exercises.length, item.insertPosition));
          session.exercises.splice(pos, 0, added);
        } else {
          session.exercises.push(added);
        }
      }
    }
  }

  for (const s of sessions) {
    s.exercises.forEach((ex, idx) => {
      ex.sortOrder = idx;
    });
    s.effectiveTotalSets = round2(s.exercises.reduce((acc, e) => acc + e.effectiveSets, 0));
  }

  return sessions;
}

/**
 * Gera uma prévia instantânea da ordem final e das séries válidas equivalentes de uma
 * sessão ao aplicar os ajustes em rascunho da camada atual sobre a camada anterior.
 */
export function previewSessionWithDraftItems(
  previousSession: EffectiveWorkoutSession,
  draftItems: UpsertWorkoutLayerItemInput[],
  currentLayerName: string,
  exerciseMap: Map<string, Exercise>
): PreviewSessionExercise[] {
  const list: PreviewSessionExercise[] = previousSession.exercises.map((e) => ({
    key: e.id,
    exerciseId: e.exerciseId,
    name: e.exercise?.name ?? exerciseMap.get(e.exerciseId)?.name ?? e.exerciseId,
    sets: e.sets,
    effectiveSets: e.effectiveSets,
    repRange: e.repRange,
    setBlocks: resolveExerciseSetBlocks(e).map((b) => ({ ...b })),
    fromCurrentLayer: false,
    setsDeltaInCurrentLayer: 0,
    originLayerName: e.addedByLayerName,
  }));

  const sessionDrafts = draftItems.filter((i) => i.sessionId === previousSession.id);
  for (let idx = 0; idx < sessionDrafts.length; idx++) {
    const item = sessionDrafts[idx];
    if (item.action === 'add_sets' && (item.sessionExerciseId || item.exerciseId)) {
      const target =
        (item.sessionExerciseId
          ? list.find((e) => e.key === item.sessionExerciseId)
          : undefined) ??
        (item.exerciseId ? list.find((e) => e.exerciseId === item.exerciseId) : undefined);
      if (target) {
        const prevEff = target.effectiveSets;
        if (item.setBlocks && item.setBlocks.length > 0) {
          const overrideBlocks = resolveLayerItemBlocks(item);
          target.setBlocks = overrideBlocks;
          target.sets = overrideBlocks.reduce((acc, b) => acc + b.sets, 0);
          target.repRange = formatSetBlocksRepRange(overrideBlocks);
        } else {
          const nextBlocks = applyDeltaToSetBlocks(target.setBlocks, item.setsDelta ?? 1);
          target.setBlocks = nextBlocks;
          target.sets = nextBlocks.reduce((acc, b) => acc + b.sets, 0);
          if (nextBlocks.length > 1 || target.repRange.includes('+')) {
            target.repRange = formatSetBlocksRepRange(nextBlocks);
          }
        }
        target.effectiveSets = computeExerciseEffectiveSets(target);
        target.setsDeltaInCurrentLayer = round2(
          target.setsDeltaInCurrentLayer + (target.effectiveSets - prevEff)
        );
      }
    } else if (item.action === 'add_exercise' && item.exerciseId) {
      const ex = exerciseMap.get(item.exerciseId);
      const blocks = resolveLayerItemBlocks(item);
      const rawSets = blocks.reduce((acc, b) => acc + b.sets, 0);
      const effSets = computeExerciseEffectiveSets({
        sets: rawSets,
        repRange: blocks[0].repRange,
        setBlocks: blocks,
      });
      const entry: PreviewSessionExercise = {
        key: item.id || `draft_${idx}`,
        exerciseId: item.exerciseId,
        name: ex?.name ?? item.exerciseId,
        sets: rawSets,
        effectiveSets: effSets,
        repRange: item.repRange || blocks[0].repRange,
        setBlocks: blocks,
        fromCurrentLayer: true,
        setsDeltaInCurrentLayer: effSets,
        originLayerName: currentLayerName || 'Nova camada',
      };
      if (item.insertPosition !== null && item.insertPosition !== undefined) {
        const pos = Math.max(0, Math.min(list.length, item.insertPosition));
        list.splice(pos, 0, entry);
      } else {
        list.push(entry);
      }
    }
  }

  return list;
}
