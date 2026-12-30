import type { BodyCheckinDay, CheckinPhoto, CheckinPhotoPose, WeightLog } from '@meu-espaco/shared';
import { round2 } from '../http/utils.js';

const POSE_SORT_WEIGHT: Record<CheckinPhotoPose, number> = {
  front: 0,
  back: 1,
  side: 2,
  other: 3,
};

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Calcula a média móvel de 7 dias (`[targetDate - 6d .. targetDate]`) sobre a série
 * consolidada de pesos diários, replicando exatamente a regra de `computeWeightStats`.
 */
function computeRolling7dForDate(
  dailyWeights: Array<{ ts: number; weightKg: number }>,
  targetDate: string
): number | null {
  const targetTs = Date.parse(`${targetDate}T00:00:00Z`);
  if (Number.isNaN(targetTs)) return null;

  const window = dailyWeights.filter((item) => {
    const diffDays = (targetTs - item.ts) / DAY_MS;
    return diffDays >= 0 && diffDays < 7;
  });
  if (window.length === 0) return null;

  const sum = window.reduce((acc, item) => acc + item.weightKg, 0);
  return round2(sum / window.length);
}

/**
 * Agrupa fotos de check-in por data (`logDate`, mais recente primeiro), ordena poses
 * de forma consistente (`front` → `back` → `side` → `other`) e cruza automaticamente
 * cada dia com o peso registrado e a média móvel de 7 dias daquela data.
 */
export function buildBodyCheckinDays(
  photos: CheckinPhoto[],
  weightLogs: WeightLog[]
): BodyCheckinDay[] {
  // Mapa de peso exato por data (prioriza última leitura com peso no dia)
  const weightByDate = new Map<string, WeightLog>();
  const latestWeightNumberByDay = new Map<string, number>();

  for (const log of weightLogs) {
    const existing = weightByDate.get(log.logDate);
    if (!existing || log.weightKg !== null) {
      weightByDate.set(log.logDate, log);
    }
    if (log.weightKg !== null && Number.isFinite(log.weightKg)) {
      latestWeightNumberByDay.set(log.logDate, log.weightKg);
    }
  }

  const dailyWeights = Array.from(latestWeightNumberByDay.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([logDate, weightKg]) => ({
      ts: Date.parse(`${logDate}T00:00:00Z`),
      weightKg,
    }));

  const grouped = new Map<string, CheckinPhoto[]>();
  for (const photo of photos) {
    const list = grouped.get(photo.logDate) ?? [];
    list.push(photo);
    grouped.set(photo.logDate, list);
  }

  const sortedDates = [...grouped.keys()].sort((a, b) => b.localeCompare(a));

  return sortedDates.map((logDate) => {
    const dayPhotos = [...(grouped.get(logDate) ?? [])].sort((a, b) => {
      const poseDiff = POSE_SORT_WEIGHT[a.pose] - POSE_SORT_WEIGHT[b.pose];
      if (poseDiff !== 0) return poseDiff;
      return a.createdAt.localeCompare(b.createdAt);
    });

    const matchedWeight = weightByDate.get(logDate) ?? null;

    return {
      logDate,
      photos: dayPhotos,
      weightKg: matchedWeight?.weightKg ?? null,
      weightLogId: matchedWeight?.id ?? null,
      weightFasting: matchedWeight ? matchedWeight.fasting : null,
      weightNotes: matchedWeight?.notes ?? '',
      movingAvg7dKg: computeRolling7dForDate(dailyWeights, logDate),
    };
  });
}
