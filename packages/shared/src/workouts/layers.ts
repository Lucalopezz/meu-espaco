import { z } from 'zod';
import { ExerciseSchema } from './exercises.js';
import { UpsertWorkoutSetBlockSchema, WorkoutSetBlockSchema } from './setTypes.js';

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
