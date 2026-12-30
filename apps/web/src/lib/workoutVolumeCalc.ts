import {
  computeExerciseEffectiveSets,
  type MuscleGroup,
  type MuscleVolumeEntry,
  type PlanVolumeSummary,
  type SessionVolumeSummary,
  type WorkoutPlan,
} from '@meu-espaco/shared';
import type { EffectiveWorkoutSession } from './workoutLayers';

/**
 * Arredonda um número para duas casas decimais, mantendo paridade com o servidor.
 */
function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Classifica o volume semanal de um músculo frente à sua faixa-alvo (mínimo–máximo).
 */
function classifyStatus(
  sets: number,
  minSets: number,
  maxSets: number
): 'below' | 'optimal' | 'above' {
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
