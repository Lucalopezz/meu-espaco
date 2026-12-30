import { z } from 'zod';

export const WorkoutSetTypeSchema = z.enum([
  'work_set',
  'top_set',
  'back_off',
  'muscle_round',
  'cluster',
  'rest_pause',
  'drop_set',
  'myo_reps',
  'deadstop',
]);
export type WorkoutSetType = z.infer<typeof WorkoutSetTypeSchema>;

export interface WorkoutSetTypeMeta {
  id: WorkoutSetType;
  label: string;
  shortLabel: string;
  defaultVolumeFactor: number;
  defaultRepRange: string;
  description: string;
}

export const WORKOUT_SET_TYPES: WorkoutSetType[] = [
  'work_set',
  'top_set',
  'back_off',
  'muscle_round',
  'cluster',
  'rest_pause',
  'drop_set',
  'myo_reps',
  'deadstop',
];

export const WORKOUT_SET_TYPE_META: Record<WorkoutSetType, WorkoutSetTypeMeta> = {
  work_set: {
    id: 'work_set',
    label: 'Work-set',
    shortLabel: 'Work-set',
    defaultVolumeFactor: 1,
    defaultRepRange: '6-10',
    description: 'Série de trabalho tradicional próxima à falha (0–2 RIR).',
  },
  top_set: {
    id: 'top_set',
    label: 'Top Set',
    shortLabel: 'Top Set',
    defaultVolumeFactor: 1,
    defaultRepRange: '5-9',
    description: 'Série principal mais pesada do exercício (geralmente antes do Back-off).',
  },
  back_off: {
    id: 'back_off',
    label: 'Back-off Set',
    shortLabel: 'Back-off',
    defaultVolumeFactor: 1,
    defaultRepRange: '8-12',
    description: 'Série com redução de 15–30% da carga após a Top Set / Work-set.',
  },
  muscle_round: {
    id: 'muscle_round',
    label: 'Muscle Round',
    shortLabel: 'MR',
    defaultVolumeFactor: 2,
    defaultRepRange: '6x4 (10-15s)',
    description: '6 blocos de 4 reps com 10–15s de pausa (falha no último bloco).',
  },
  cluster: {
    id: 'cluster',
    label: 'Cluster-Set',
    shortLabel: 'Cluster',
    defaultVolumeFactor: 2,
    defaultRepRange: '3x3 (20s)',
    description: 'Mini-blocos de repetições separados por pausas curtas intra-série.',
  },
  rest_pause: {
    id: 'rest_pause',
    label: 'Rest-Pause',
    shortLabel: 'Rest-Pause',
    defaultVolumeFactor: 2,
    defaultRepRange: 'Falha + 15s',
    description: 'Série até a falha seguida de 1–2 mini-séries após 15–20s de pausa.',
  },
  drop_set: {
    id: 'drop_set',
    label: 'Drop-Set',
    shortLabel: 'Drop-Set',
    defaultVolumeFactor: 1.5,
    defaultRepRange: '8-12 + drop',
    description: 'Após atingir a falha, reduz ~20–30% da carga sem descanso e continua.',
  },
  myo_reps: {
    id: 'myo_reps',
    label: 'Myo-Reps',
    shortLabel: 'Myo-Reps',
    defaultVolumeFactor: 2,
    defaultRepRange: '12-15 + 3-5',
    description: 'Série ativadora seguida de mini-séries curtas com 15–20s de pausa.',
  },
  deadstop: {
    id: 'deadstop',
    label: 'Deadstop',
    shortLabel: 'Deadstop',
    defaultVolumeFactor: 1,
    defaultRepRange: '5-8',
    description: 'Pausa completa entre cada repetição retirando a inércia do peso.',
  },
};

export const WorkoutSetBlockSchema = z.object({
  type: WorkoutSetTypeSchema.default('work_set'),
  sets: z.number().int().min(1).max(30).default(1),
  repRange: z.string().default('8-12'),
  volumeFactor: z.number().min(0.25).max(5).default(1),
});
export type WorkoutSetBlock = z.infer<typeof WorkoutSetBlockSchema>;

export const UpsertWorkoutSetBlockSchema = z.object({
  type: WorkoutSetTypeSchema.optional().default('work_set'),
  sets: z.number().int().min(1).max(30).default(1),
  repRange: z.string().optional().default('8-12'),
  volumeFactor: z.number().min(0.25).max(5).optional(),
});
export type UpsertWorkoutSetBlockInput = z.input<typeof UpsertWorkoutSetBlockSchema>;

/**
 * Retorna os blocos de série normalizados de um exercício (com fallback para um bloco
 * padrão `work_set` de fator 1.0× em registros legados sem `setBlocks`).
 */
export function resolveExerciseSetBlocks(exercise: {
  sets: number;
  repRange: string;
  setBlocks?: WorkoutSetBlock[];
}): WorkoutSetBlock[] {
  if (exercise.setBlocks && exercise.setBlocks.length > 0) {
    return exercise.setBlocks;
  }
  return [
    {
      type: 'work_set',
      sets: Math.max(1, exercise.sets),
      repRange: exercise.repRange || '8-12',
      volumeFactor: 1,
    },
  ];
}

/**
 * Calcula o total de séries válidas equivalentes de um exercício somando
 * `bloco.sets × bloco.volumeFactor` com arredondamento para duas casas decimais.
 */
export function computeExerciseEffectiveSets(exercise: {
  sets: number;
  repRange: string;
  setBlocks?: WorkoutSetBlock[];
}): number {
  const blocks = resolveExerciseSetBlocks(exercise);
  const total = blocks.reduce((acc, b) => acc + b.sets * b.volumeFactor, 0);
  return Math.round(total * 100) / 100;
}

/**
 * Calcula a quantidade bruta (nominal) de séries de um exercício somando `bloco.sets`.
 */
export function computeExerciseRawSets(exercise: {
  sets: number;
  repRange: string;
  setBlocks?: WorkoutSetBlock[];
}): number {
  const blocks = resolveExerciseSetBlocks(exercise);
  return blocks.reduce((acc, b) => acc + b.sets, 0);
}
