import {
  WORKOUT_SET_TYPE_META,
  WorkoutSetBlockSchema,
  computeExerciseEffectiveSets,
  computeExerciseRawSets,
  resolveExerciseSetBlocks,
  type MuscleGroup,
  type MuscleVolumeEntry,
  type PlanVolumeSummary,
  type SessionVolumeSummary,
  type UpsertSessionExerciseInput,
  type UpsertWorkoutSetBlockInput,
  type WorkoutPlan,
  type WorkoutSession,
  type WorkoutSessionExercise,
  type WorkoutSetBlock,
} from '@meu-espaco/shared';
import { makeId, round2 } from '../http/utils.js';

/**
 * Preserva os IDs (`wse_...`) dos exercícios existentes ao atualizar uma sessão de treino,
 * pareando primeiro por `id` explícito e depois por `exerciseId` na ordem em que aparecem.
 * Isso impede que ajustes `+ Séries` em camadas de volume percam o vínculo ao editar a sessão.
 */
export function resolvePreservedSessionExerciseIds(
  existingExercises: WorkoutSessionExercise[],
  incomingExercises: UpsertSessionExerciseInput[]
): string[] {
  const existingIds = new Set(existingExercises.map((e) => e.id));
  const usedIds = new Set<string>();

  // 1ª passada: reserva IDs explicitamente informados que ainda pertencem à sessão.
  const resolved: Array<string | null> = incomingExercises.map((e) => {
    if (e.id && existingIds.has(e.id) && !usedIds.has(e.id)) {
      usedIds.add(e.id);
      return e.id;
    }
    return null;
  });

  // 2ª passada: para itens sem ID (ex.: payload via API/script), reaproveita o próximo ID livre do mesmo exerciseId.
  return incomingExercises.map((e, idx) => {
    const direct = resolved[idx];
    if (direct) return direct;
    const reusable = existingExercises.find(
      (orig) => orig.exerciseId === e.exerciseId && !usedIds.has(orig.id)
    );
    if (reusable) {
      usedIds.add(reusable.id);
      return reusable.id;
    }
    return e.id || makeId('wse');
  });
}

/**
 * Faz o parse opcional de `set_blocks_json` para itens `add_sets`: retorna `[]`
 * quando `null`/vazio (indicando modo delta ±N) ou os blocos validados quando preenchido
 * (indicando substituição explícita de blocos/técnicas na camada).
 */
export function parseOptionalSetBlocksJson(
  rawJson: string | null | undefined
): WorkoutSetBlock[] {
  if (!rawJson) return [];
  try {
    const parsed = JSON.parse(rawJson);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed
        .map((item) => WorkoutSetBlockSchema.safeParse(item))
        .filter((res) => res.success)
        .map((res) => res.data);
    }
  } catch {
    // ignora JSON inválido e volta para modo delta
  }
  return [];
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
 * exercício, priorizando `work_set` e removendo blocos zerados quando restarem outros,
 * garantindo ao menos 1 série válida no exercício.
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

  let remainingToRemove = Math.abs(delta);
  const totalRaw = blocks.reduce((acc, b) => acc + b.sets, 0);
  // Mantém no mínimo 1 série bruta no exercício
  remainingToRemove = Math.min(remainingToRemove, Math.max(0, totalRaw - 1));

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
 * Faz o parse seguro da coluna `set_blocks_json` do SQLite, retornando o fallback
 * padrão (`work_set` com fator 1.0×) quando nulo, vazio ou inválido.
 */
export function parseSetBlocksJson(
  rawJson: string | null | undefined,
  fallbackSets: number,
  fallbackRepRange: string
): WorkoutSetBlock[] {
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const valid = parsed
          .map((item) => WorkoutSetBlockSchema.safeParse(item))
          .filter((res) => res.success)
          .map((res) => res.data);
        if (valid.length > 0) return valid;
      }
    } catch {
      // ignora JSON corrompido e usa o fallback seguro
    }
  }
  return [
    {
      type: 'work_set',
      sets: Math.max(1, fallbackSets),
      repRange: fallbackRepRange || '8-12',
      volumeFactor: 1,
    },
  ];
}

/**
 * Normaliza blocos de série vindos de payloads da API, preenchendo `volumeFactor`
 * com o padrão da técnica escolhida quando omitido e sincronizando `sets` e `repRange`.
 */
export function normalizeSetBlocksInput(
  rawBlocks: UpsertWorkoutSetBlockInput[] | undefined,
  fallbackSets: number,
  fallbackRepRange: string
): { setBlocks: WorkoutSetBlock[]; sets: number; repRange: string } {
  if (!rawBlocks || rawBlocks.length === 0) {
    const sets = Math.max(1, fallbackSets || 1);
    const repRange = (fallbackRepRange || '8-12').trim() || '8-12';
    return {
      setBlocks: [{ type: 'work_set', sets, repRange, volumeFactor: 1 }],
      sets,
      repRange,
    };
  }

  const setBlocks: WorkoutSetBlock[] = rawBlocks.map((b) => {
    const type = b.type ?? 'work_set';
    const meta = WORKOUT_SET_TYPE_META[type];
    const sets = Math.max(1, Math.min(30, Math.round(b.sets ?? 1)));
    const repRange = (b.repRange ?? meta.defaultRepRange).trim() || meta.defaultRepRange;
    const volumeFactor =
      b.volumeFactor !== undefined ? round2(b.volumeFactor) : meta.defaultVolumeFactor;
    return { type, sets, repRange, volumeFactor };
  });

  const totalRawSets = setBlocks.reduce((acc, b) => acc + b.sets, 0);
  const repRange = formatSetBlocksRepRange(setBlocks);

  return {
    setBlocks,
    sets: Math.max(1, totalRawSets),
    repRange,
  };
}

/**
 * Serializa blocos de série para armazenamento em `set_blocks_json` no SQLite.
 * Retorna `null` quando o exercício tem apenas um bloco padrão `work_set` (1.0×),
 * mantendo o banco compacto para o caso mais comum.
 */
export function serializeSetBlocksJson(blocks: WorkoutSetBlock[] | undefined): string | null {
  if (!blocks || blocks.length === 0) return null;
  if (blocks.length === 1 && blocks[0].type === 'work_set' && blocks[0].volumeFactor === 1) {
    return null;
  }
  return JSON.stringify(blocks);
}

/**
 * Formata os blocos de série de um exercício em texto conciso (ex.: para Markdown da IA).
 */
export function formatSetBlocksSummary(exercise: {
  sets: number;
  repRange: string;
  setBlocks?: WorkoutSetBlock[];
}): string {
  const blocks = resolveExerciseSetBlocks(exercise);
  const isSimpleWorkSet =
    blocks.length === 1 && blocks[0].type === 'work_set' && blocks[0].volumeFactor === 1;
  if (isSimpleWorkSet) {
    return `${blocks[0].sets}× ${blocks[0].repRange}`;
  }

  const parts = blocks.map((b) => {
    const label = WORKOUT_SET_TYPE_META[b.type].label;
    return `${b.sets}× ${label} (${b.repRange})`;
  });
  const effective = computeExerciseEffectiveSets(exercise);
  const raw = computeExerciseRawSets(exercise);
  const suffix = effective !== raw ? ` [= ${effective} séries válidas]` : '';
  return `${parts.join(' + ')}${suffix}`;
}

/**
 * Aplica cumulativamente as camadas de escalabilidade de volume de um plano
 * (da primeira camada extra até `targetLayerId`) sobre as sessões base.
 * Quando `targetLayerId` é nulo, retorna o plano na Camada 1 (Base) sem alterações.
 */
export function applyVolumeLayersToPlan(
  plan: WorkoutPlan,
  targetLayerId: string | null = plan.activeLayerId
): WorkoutPlan {
  if (!targetLayerId || plan.layers.length === 0) return plan;

  const sortedLayers = [...plan.layers].sort((a, b) => a.sortOrder - b.sortOrder);
  const targetIdx = sortedLayers.findIndex((l) => l.id === targetLayerId);
  if (targetIdx === -1) return plan;

  const activeLayers = sortedLayers.slice(0, targetIdx + 1);
  const sessions: WorkoutSession[] = plan.sessions.map((s) => ({
    ...s,
    exercises: s.exercises.map((e) => ({
      ...e,
      setBlocks: resolveExerciseSetBlocks(e).map((b) => ({ ...b })),
    })),
  }));
  const sessionMap = new Map(sessions.map((s) => [s.id, s]));

  for (const layer of activeLayers) {
    for (const item of layer.items) {
      const session = sessionMap.get(item.sessionId);
      if (!session) continue;

      if (item.action === 'add_sets' && (item.sessionExerciseId || item.exerciseId)) {
        const targetEx =
          (item.sessionExerciseId
            ? session.exercises.find((e) => e.id === item.sessionExerciseId)
            : undefined) ??
          (item.exerciseId
            ? session.exercises.find((e) => e.exerciseId === item.exerciseId)
            : undefined);
        if (targetEx) {
          if (item.setBlocks && item.setBlocks.length > 0) {
            const overrideBlocks = item.setBlocks.map((b) => ({ ...b }));
            targetEx.setBlocks = overrideBlocks;
            targetEx.sets = overrideBlocks.reduce((acc, b) => acc + b.sets, 0);
            targetEx.repRange = formatSetBlocksRepRange(overrideBlocks);
          } else {
            const nextBlocks = applyDeltaToSetBlocks(
              resolveExerciseSetBlocks(targetEx),
              item.setsDelta
            );
            targetEx.setBlocks = nextBlocks;
            targetEx.sets = nextBlocks.reduce((acc, b) => acc + b.sets, 0);
            if (nextBlocks.length > 1 || targetEx.repRange.includes('+')) {
              targetEx.repRange = formatSetBlocksRepRange(nextBlocks);
            }
          }
          if (item.notes) {
            targetEx.notes = targetEx.notes
              ? `${targetEx.notes} · [${layer.name}] ${item.notes}`
              : `[${layer.name}] ${item.notes}`;
          }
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
        const addedExercise = {
          id: item.id,
          exerciseId: item.exerciseId,
          sets: Math.max(1, rawSets),
          repRange: item.repRange || itemBlocks[0].repRange || '8-12',
          setBlocks: itemBlocks,
          baseLoadKg: item.baseLoadKg ?? null,
          restSeconds: item.restSeconds ?? 90,
          notes: item.notes ? `[${layer.name}] ${item.notes}` : `[${layer.name}]`,
          sortOrder: session.exercises.length,
          exercise: item.exercise,
        };
        if (item.insertPosition !== null && item.insertPosition !== undefined) {
          const pos = Math.max(0, Math.min(session.exercises.length, item.insertPosition));
          session.exercises.splice(pos, 0, addedExercise);
        } else {
          session.exercises.push(addedExercise);
        }
      }
    }
  }

  for (const session of sessions) {
    session.exercises.forEach((ex, idx) => {
      ex.sortOrder = idx;
    });
  }

  return {
    ...plan,
    sessions,
  };
}

/**
 * Classifica um volume semanal de séries em relação à faixa alvo (mínimo–máximo)
 * de um grupamento muscular.
 */
export function classifyVolumeStatus(
  sets: number,
  minSets: number,
  maxSets: number
): 'below' | 'optimal' | 'above' {
  if (sets < minSets) return 'below';
  if (sets > maxSets) return 'above';
  return 'optimal';
}

/**
 * Calcula o volume semanal de um plano de treino considerando a equivalência de
 * séries válidas de cada bloco (`sets × volumeFactor`), tanto direto (1.0×) quanto
 * secundário ponderado (0.5× padrão), consolidado por grupamento muscular e por sessão.
 */
export function computePlanVolume(plan: WorkoutPlan, muscles: MuscleGroup[]): PlanVolumeSummary {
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

  for (const session of plan.sessions) {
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
      statusDirect: classifyVolumeStatus(directSets, m.minSets, m.maxSets),
      statusTotal: classifyVolumeStatus(totalSets, m.minSets, m.maxSets),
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
