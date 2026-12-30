import {
  WORKOUT_SET_TYPE_META,
  computeExerciseEffectiveSets,
  resolveExerciseSetBlocks,
  type Exercise,
  type MuscleGroup,
  type MuscleVolumeEntry,
  type PlanVolumeSummary,
  type SessionVolumeSummary,
  type UpsertWorkoutLayerItemInput,
  type WorkoutPlan,
  type WorkoutSession,
  type WorkoutSessionExercise,
  type WorkoutSetBlock,
} from '@meu-espaco/shared';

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
 * Resolve o exercício alvo de um ajuste `+ Séries` (`add_sets`) a partir da sessão
 * acumulada da camada anterior, usando `sessionExerciseId` com fallback para `exerciseId`
 * na sessão e no catálogo para evitar que o resumo exiba rótulos genéricos.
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
    return {
      targetExercise,
      exerciseName: resolvedName,
      isOrphaned: false,
    };
  }

  const catalogName = item.exerciseId ? (exerciseMap.get(item.exerciseId)?.name ?? null) : null;
  return {
    targetExercise: null,
    exerciseName: catalogName,
    isOrphaned: true,
  };
}

/**
 * Formata o resumo textual de `repRange` a partir dos blocos de série de um exercício.
 */
export function formatSetBlocksRepRange(blocks: WorkoutSetBlock[]): string {
  if (blocks.length === 0) return '8-12';
  if (blocks.length === 1) return blocks[0].repRange;
  return blocks
    .map((b) => `${b.sets}× ${WORKOUT_SET_TYPE_META[b.type].shortLabel}`)
    .join(' + ');
}

/**
 * Aplica um delta positivo ou negativo de séries (`setsDelta`) sobre os blocos de um
 * exercício, priorizando `work_set` e removendo blocos zerados quando houver outros,
 * preservando ao menos 1 série no exercício.
 */
export function applyDeltaToSetBlocks(
  rawBlocks: WorkoutSetBlock[],
  delta: number
): WorkoutSetBlock[] {
  const blocks = rawBlocks.map((b) => ({ ...b }));
  if (blocks.length === 0) {
    return [{ type: 'work_set', sets: Math.max(1, 1 + delta), repRange: '8-12', volumeFactor: 1 }];
  }
  if (delta === 0) return blocks;

  if (delta > 0) {
    const workIdx = blocks.findIndex((b) => b.type === 'work_set');
    const targetIdx = workIdx >= 0 ? workIdx : 0;
    blocks[targetIdx].sets = Math.min(30, blocks[targetIdx].sets + delta);
    return blocks;
  }

  const totalRaw = blocks.reduce((acc, b) => acc + b.sets, 0);
  let remainingToRemove = Math.min(Math.abs(delta), Math.max(0, totalRaw - 1));

  const orderedIndices = [
    ...blocks.map((b, i) => ({ b, i })).filter(({ b }) => b.type === 'work_set').map(({ i }) => i),
    ...blocks.map((b, i) => ({ b, i })).filter(({ b }) => b.type !== 'work_set').map(({ i }) => i),
  ];

  for (const idx of orderedIndices) {
    if (remainingToRemove <= 0) break;
    const take = Math.min(blocks[idx].sets, remainingToRemove);
    blocks[idx].sets -= take;
    remainingToRemove -= take;
  }

  const nonEmpty = blocks.filter((b) => b.sets > 0);
  return nonEmpty.length > 0 ? nonEmpty : [{ ...blocks[0], sets: 1 }];
}

/**
 * Arredonda um número para duas casas decimais, mantendo paridade com o cálculo
 * de volume semanal do servidor.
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
    return {
      ...s,
      baseTotalSets,
      effectiveTotalSets: baseTotalSets,
      exercises,
    };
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
  const list: PreviewSessionExercise[] = previousSession.exercises.map((e) => {
    const blocks = resolveExerciseSetBlocks(e).map((b) => ({ ...b }));
    return {
      key: e.id,
      exerciseId: e.exerciseId,
      name: e.exercise?.name ?? exerciseMap.get(e.exerciseId)?.name ?? e.exerciseId,
      sets: e.sets,
      effectiveSets: e.effectiveSets,
      repRange: e.repRange,
      setBlocks: blocks,
      fromCurrentLayer: false,
      setsDeltaInCurrentLayer: 0,
      originLayerName: e.addedByLayerName,
    };
  });

  const sessionDrafts = draftItems.filter((i) => i.sessionId === previousSession.id);
  for (let idx = 0; idx < sessionDrafts.length; idx++) {
    const item = sessionDrafts[idx];
    if (item.action === 'add_sets' && (item.sessionExerciseId || item.exerciseId)) {
      const target =
        (item.sessionExerciseId
          ? list.find((e) => e.key === item.sessionExerciseId)
          : undefined) ??
        (item.exerciseId
          ? list.find((e) => e.exerciseId === item.exerciseId)
          : undefined);
      if (target) {
        const prevEff = target.effectiveSets;
        if (item.setBlocks && item.setBlocks.length > 0) {
          const overrideBlocks = resolveLayerItemBlocks(item);
          target.setBlocks = overrideBlocks;
          target.sets = overrideBlocks.reduce((acc, b) => acc + b.sets, 0);
          target.repRange = formatSetBlocksRepRange(overrideBlocks);
        } else {
          const delta = item.setsDelta ?? 1;
          const nextBlocks = applyDeltaToSetBlocks(target.setBlocks, delta);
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

/**
 * Classifica o volume semanal de um músculo frente à sua faixa-alvo (mínimo–máximo).
 */
function classifyStatus(sets: number, minSets: number, maxSets: number): 'below' | 'optimal' | 'above' {
  if (sets < minSets) return 'below';
  if (sets > maxSets) return 'above';
  return 'optimal';
}

/**
 * Calcula o resumo de volume semanal (`PlanVolumeSummary`) a partir das sessões
 * efetivas já montadas para uma camada pré-visualizada, ponderando cada exercício
 * pela equivalência de séries válidas dos seus blocos (`sets × volumeFactor`).
 */
export function computePlanVolumeFromSessions(
  plan: WorkoutPlan,
  effectiveSessions: EffectiveWorkoutSession[],
  muscles: MuscleGroup[]
): PlanVolumeSummary {
  const muscleMap = new Map(muscles.map((m) => [m.id, m]));
  const freqBySession = new Map<string, number>();

  for (const sessionId of Object.values(plan.weekSchedule)) {
    if (!sessionId) continue;
    freqBySession.set(sessionId, (freqBySession.get(sessionId) ?? 0) + 1);
  }

  const weeklyTotals = new Map<string, { direct: number; secondary: number }>();
  for (const m of muscles) {
    weeklyTotals.set(m.id, { direct: 0, secondary: 0 });
  }

  let totalDirectSets = 0;
  let sessionsPerWeek = 0;
  const bySession: SessionVolumeSummary[] = [];

  for (const session of effectiveSessions) {
    const freq = freqBySession.get(session.id) ?? 0;
    sessionsPerWeek += freq;

    const sessionMuscles = new Map<string, { direct: number; secondary: number }>();
    let sessionSets = 0;

    for (const item of session.exercises) {
      const effectiveSets = computeExerciseEffectiveSets(item);
      sessionSets += effectiveSets;
      const ex = item.exercise;
      if (!ex) continue;

      const sPrim = sessionMuscles.get(ex.primaryMuscleId) ?? { direct: 0, secondary: 0 };
      sPrim.direct += effectiveSets;
      sessionMuscles.set(ex.primaryMuscleId, sPrim);

      if (freq > 0) {
        totalDirectSets += effectiveSets * freq;
        const wPrim = weeklyTotals.get(ex.primaryMuscleId);
        if (wPrim) wPrim.direct += effectiveSets * freq;
      }

      for (const sec of ex.secondaryMuscles) {
        const contrib = effectiveSets * sec.factor;
        const sSec = sessionMuscles.get(sec.muscleGroupId) ?? { direct: 0, secondary: 0 };
        sSec.secondary += contrib;
        sessionMuscles.set(sec.muscleGroupId, sSec);

        if (freq > 0) {
          const wSec = weeklyTotals.get(sec.muscleGroupId);
          if (wSec) wSec.secondary += contrib * freq;
        }
      }
    }

    bySession.push({
      sessionId: session.id,
      sessionName: session.name,
      frequencyPerWeek: freq,
      totalSets: round2(sessionSets),
      byMuscle: Array.from(sessionMuscles.entries())
        .map(([muscleGroupId, v]) => ({
          muscleGroupId,
          muscleName: muscleMap.get(muscleGroupId)?.name ?? muscleGroupId,
          directSets: round2(v.direct),
          secondarySets: round2(v.secondary),
          totalSets: round2(v.direct + v.secondary),
        }))
        .sort((a, b) => b.totalSets - a.totalSets),
    });
  }

  const byMuscle: MuscleVolumeEntry[] = muscles.map((m) => {
    const v = weeklyTotals.get(m.id) ?? { direct: 0, secondary: 0 };
    const directSets = round2(v.direct);
    const secondarySets = round2(v.secondary);
    const totalSets = round2(directSets + secondarySets);
    return {
      muscleGroupId: m.id,
      muscleName: m.name,
      region: m.region,
      directSets,
      secondarySets,
      totalSets,
      minSets: m.minSets,
      maxSets: m.maxSets,
      statusDirect: classifyStatus(directSets, m.minSets, m.maxSets),
      statusTotal: classifyStatus(totalSets, m.minSets, m.maxSets),
    };
  });

  return {
    planId: plan.id,
    planName: plan.name,
    sessionsPerWeek,
    totalDirectSets: round2(totalDirectSets),
    byMuscle,
    bySession,
  };
}
