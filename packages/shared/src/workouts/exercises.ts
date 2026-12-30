import { z } from 'zod';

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

export interface ExerciseSearchFilters {
  search?: string;
  muscleId?: string;
  performedOnly?: boolean;
}
