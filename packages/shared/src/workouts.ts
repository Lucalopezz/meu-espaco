import { z } from 'zod';
import { WeekDayKeySchema } from './calendar.js';

export const MuscleRegionSchema = z.enum(['upper', 'lower', 'core']);
export type MuscleRegion = z.infer<typeof MuscleRegionSchema>;

export const MuscleGroupSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  region: MuscleRegionSchema,
  minSets: z.number().min(0).max(60),
  maxSets: z.number().min(0).max(60),
  sortOrder: z.number().int().default(0),
});
export type MuscleGroup = z.infer<typeof MuscleGroupSchema>;

export const UpdateMuscleTargetsSchema = z.array(
  z.object({
    id: z.string().min(1),
    minSets: z.number().min(0).max(60),
    maxSets: z.number().min(0).max(60),
  })
);
export type UpdateMuscleTargetsInput = z.infer<typeof UpdateMuscleTargetsSchema>;

export const ExerciseSecondaryMuscleSchema = z.object({
  muscleGroupId: z.string().min(1),
  factor: z.number().min(0.1).max(1.0).default(0.5),
});
export type ExerciseSecondaryMuscle = z.infer<typeof ExerciseSecondaryMuscleSchema>;

export const ExerciseSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  primaryMuscleId: z.string().min(1),
  secondaryMuscles: z.array(ExerciseSecondaryMuscleSchema).default([]),
  equipment: z.string().default(''),
  baseLoadKg: z.number().min(0).nullable().default(null),
  defaultSets: z.number().int().min(1).max(20).default(3),
  repRange: z.string().default('8-12'),
  notes: z.string().default(''),
  performed: z.boolean().default(true),
  isCustom: z.boolean().default(false),
});
export type Exercise = z.infer<typeof ExerciseSchema>;

export const CreateExerciseSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().trim().min(1),
  primaryMuscleId: z.string().min(1),
  secondaryMuscles: z.array(ExerciseSecondaryMuscleSchema).optional().default([]),
  equipment: z.string().optional().default(''),
  baseLoadKg: z.number().min(0).nullable().optional().default(null),
  defaultSets: z.number().int().min(1).max(20).optional().default(3),
  repRange: z.string().optional().default('8-12'),
  notes: z.string().optional().default(''),
  performed: z.boolean().optional().default(true),
});
export type CreateExerciseInput = z.input<typeof CreateExerciseSchema>;

export const UpdateExerciseSchema = CreateExerciseSchema.partial();
export type UpdateExerciseInput = z.input<typeof UpdateExerciseSchema>;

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

export const WorkoutSessionExerciseSchema = z.object({
  id: z.string().min(1),
  exerciseId: z.string().min(1),
  sets: z.number().int().min(1).max(30).default(3),
  repRange: z.string().default('8-12'),
  setBlocks: z.array(WorkoutSetBlockSchema).default([]),
  baseLoadKg: z.number().min(0).nullable().default(null),
  restSeconds: z.number().int().min(0).max(600).default(90),
  notes: z.string().default(''),
  sortOrder: z.number().int().default(0),
  exercise: ExerciseSchema.optional(),
});
export type WorkoutSessionExercise = z.infer<typeof WorkoutSessionExerciseSchema>;

export const UpsertSessionExerciseSchema = z.object({
  id: z.string().min(1).optional(),
  exerciseId: z.string().min(1),
  sets: z.number().int().min(1).max(30).optional().default(3),
  repRange: z.string().optional().default('8-12'),
  setBlocks: z.array(UpsertWorkoutSetBlockSchema).optional(),
  baseLoadKg: z.number().min(0).nullable().optional().default(null),
  restSeconds: z.number().int().min(0).max(600).optional().default(90),
  notes: z.string().optional().default(''),
  sortOrder: z.number().int().optional(),
});
export type UpsertSessionExerciseInput = z.input<typeof UpsertSessionExerciseSchema>;

export const WorkoutSessionSchema = z.object({
  id: z.string().min(1),
  planId: z.string().min(1),
  name: z.string().trim().min(1),
  subtitle: z.string().default(''),
  color: z.string().default('#0b8043'),
  sortOrder: z.number().int().default(0),
  exercises: z.array(WorkoutSessionExerciseSchema).default([]),
});
export type WorkoutSession = z.infer<typeof WorkoutSessionSchema>;

export const CreateWorkoutSessionSchema = z.object({
  name: z.string().trim().min(1),
  subtitle: z.string().optional().default(''),
  color: z.string().optional().default('#0b8043'),
  exercises: z.array(UpsertSessionExerciseSchema).optional().default([]),
});
export type CreateWorkoutSessionInput = z.input<typeof CreateWorkoutSessionSchema>;

export const UpdateWorkoutSessionSchema = z.object({
  name: z.string().trim().min(1).optional(),
  subtitle: z.string().optional(),
  color: z.string().optional(),
  sortOrder: z.number().int().optional(),
  exercises: z.array(UpsertSessionExerciseSchema).optional(),
});
export type UpdateWorkoutSessionInput = z.input<typeof UpdateWorkoutSessionSchema>;

export const WorkoutWeekScheduleSchema = z.record(WeekDayKeySchema, z.string().nullable());
export type WorkoutWeekSchedule = Record<string, string | null>;

export const WorkoutLayerActionSchema = z.enum(['add_exercise', 'add_sets']);
export type WorkoutLayerAction = z.infer<typeof WorkoutLayerActionSchema>;

export const WorkoutLayerItemSchema = z.object({
  id: z.string().min(1),
  sessionId: z.string().min(1),
  action: WorkoutLayerActionSchema,
  sessionExerciseId: z.string().nullable().default(null),
  exerciseId: z.string().nullable().default(null),
  setsDelta: z.number().int().min(-10).max(20).default(1),
  repRange: z.string().default('8-12'),
  setBlocks: z.array(WorkoutSetBlockSchema).default([]),
  baseLoadKg: z.number().min(0).nullable().default(null),
  restSeconds: z.number().int().min(0).max(600).default(90),
  notes: z.string().default(''),
  insertPosition: z.number().int().min(0).nullable().default(null),
  sortOrder: z.number().int().default(0),
  exercise: ExerciseSchema.optional(),
});
export type WorkoutLayerItem = z.infer<typeof WorkoutLayerItemSchema>;

export const UpsertWorkoutLayerItemSchema = z.object({
  id: z.string().min(1).optional(),
  sessionId: z.string().min(1),
  action: WorkoutLayerActionSchema,
  sessionExerciseId: z.string().nullable().optional().default(null),
  exerciseId: z.string().nullable().optional().default(null),
  setsDelta: z.number().int().min(-10).max(20).default(1),
  repRange: z.string().optional().default('8-12'),
  setBlocks: z.array(UpsertWorkoutSetBlockSchema).optional(),
  baseLoadKg: z.number().min(0).nullable().optional().default(null),
  restSeconds: z.number().int().min(0).max(600).optional().default(90),
  notes: z.string().optional().default(''),
  insertPosition: z.number().int().min(0).nullable().optional().default(null),
  sortOrder: z.number().int().optional(),
});
export type UpsertWorkoutLayerItemInput = z.input<typeof UpsertWorkoutLayerItemSchema>;

export const WorkoutVolumeLayerSchema = z.object({
  id: z.string().min(1),
  planId: z.string().min(1),
  name: z.string().trim().min(1),
  description: z.string().default(''),
  sortOrder: z.number().int().default(1),
  items: z.array(WorkoutLayerItemSchema).default([]),
});
export type WorkoutVolumeLayer = z.infer<typeof WorkoutVolumeLayerSchema>;

export const CreateWorkoutLayerSchema = z.object({
  name: z.string().trim().min(1),
  description: z.string().optional().default(''),
  items: z.array(UpsertWorkoutLayerItemSchema).optional().default([]),
});
export type CreateWorkoutLayerInput = z.input<typeof CreateWorkoutLayerSchema>;

export const UpdateWorkoutLayerSchema = z.object({
  name: z.string().trim().min(1).optional(),
  description: z.string().optional(),
  sortOrder: z.number().int().optional(),
  items: z.array(UpsertWorkoutLayerItemSchema).optional(),
});
export type UpdateWorkoutLayerInput = z.input<typeof UpdateWorkoutLayerSchema>;

export const WorkoutFolderSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  sortOrder: z.number().int().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type WorkoutFolder = z.infer<typeof WorkoutFolderSchema>;

export const CreateWorkoutFolderSchema = z.object({
  name: z.string().trim().min(1),
});
export type CreateWorkoutFolderInput = z.input<typeof CreateWorkoutFolderSchema>;

export const UpdateWorkoutFolderSchema = z.object({
  name: z.string().trim().min(1).optional(),
  sortOrder: z.number().int().optional(),
});
export type UpdateWorkoutFolderInput = z.input<typeof UpdateWorkoutFolderSchema>;

export const WorkoutPlanSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  subtitle: z.string().default(''),
  active: z.boolean().default(false),
  activeLayerId: z.string().nullable().default(null),
  folderId: z.string().nullable().default(null),
  weekSchedule: z.record(z.string(), z.string().nullable()).default({}),
  sessions: z.array(WorkoutSessionSchema).default([]),
  layers: z.array(WorkoutVolumeLayerSchema).default([]),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type WorkoutPlan = z.infer<typeof WorkoutPlanSchema>;

export const CreateWorkoutPlanSchema = z.object({
  name: z.string().trim().min(1),
  subtitle: z.string().optional().default(''),
  active: z.boolean().optional().default(false),
  activeLayerId: z.string().nullable().optional().default(null),
  folderId: z.string().nullable().optional().default(null),
  weekSchedule: z.record(z.string(), z.string().nullable()).optional().default({}),
});
export type CreateWorkoutPlanInput = z.input<typeof CreateWorkoutPlanSchema>;

export const UpdateWorkoutPlanSchema = z.object({
  name: z.string().trim().min(1).optional(),
  subtitle: z.string().optional(),
  active: z.boolean().optional(),
  activeLayerId: z.string().nullable().optional(),
  folderId: z.string().nullable().optional(),
  weekSchedule: z.record(z.string(), z.string().nullable()).optional(),
});
export type UpdateWorkoutPlanInput = z.input<typeof UpdateWorkoutPlanSchema>;

export const MuscleVolumeEntrySchema = z.object({
  muscleGroupId: z.string(),
  muscleName: z.string(),
  region: MuscleRegionSchema,
  directSets: z.number(),
  secondarySets: z.number(),
  totalSets: z.number(),
  minSets: z.number(),
  maxSets: z.number(),
  statusDirect: z.enum(['below', 'optimal', 'above']),
  statusTotal: z.enum(['below', 'optimal', 'above']),
});
export type MuscleVolumeEntry = z.infer<typeof MuscleVolumeEntrySchema>;

export const SessionVolumeSummarySchema = z.object({
  sessionId: z.string(),
  sessionName: z.string(),
  frequencyPerWeek: z.number(),
  totalSets: z.number(),
  byMuscle: z.array(
    z.object({
      muscleGroupId: z.string(),
      muscleName: z.string(),
      directSets: z.number(),
      secondarySets: z.number(),
      totalSets: z.number(),
    })
  ),
});
export type SessionVolumeSummary = z.infer<typeof SessionVolumeSummarySchema>;

export const PlanVolumeSummarySchema = z.object({
  planId: z.string(),
  planName: z.string(),
  sessionsPerWeek: z.number(),
  totalDirectSets: z.number(),
  byMuscle: z.array(MuscleVolumeEntrySchema),
  bySession: z.array(SessionVolumeSummarySchema),
});
export type PlanVolumeSummary = z.infer<typeof PlanVolumeSummarySchema>;

export interface ExerciseSearchFilters {
  search?: string;
  muscleId?: string;
  performedOnly?: boolean;
}

export type WorkoutPlanWithVolume = WorkoutPlan & {
  volume: PlanVolumeSummary;
  baseVolume: PlanVolumeSummary;
  activeLayerName: string | null;
};

export interface SessionWithPlanName {
  session: WorkoutSession;
  planName: string;
}
