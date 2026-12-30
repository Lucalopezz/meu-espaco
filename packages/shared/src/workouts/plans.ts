import { z } from 'zod';
import { WeekDayKeySchema } from '../calendar.js';
import { ExerciseSchema } from './exercises.js';
import { WorkoutVolumeLayerSchema } from './layers.js';
import { UpsertWorkoutSetBlockSchema, WorkoutSetBlockSchema } from './setTypes.js';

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

export interface SessionWithPlanName {
  session: WorkoutSession;
  planName: string;
}
