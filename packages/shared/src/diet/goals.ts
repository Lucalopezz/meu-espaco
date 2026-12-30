import { z } from 'zod';

export const NutritionGoalsSchema = z.object({
  bodyWeightKg: z.number().positive().default(75),
  targetKcal: z.number().positive().default(2200),
  proteinPerKg: z.number().min(0).default(2.0),
  carbsPerKg: z.number().min(0).default(3.0),
  fatPerKg: z.number().min(0).default(0.8),
  fiberG: z.number().min(0).default(30),
  targetProteinG: z.number().optional(),
  targetCarbsG: z.number().optional(),
  targetFatG: z.number().optional(),
});
export type NutritionGoals = z.infer<typeof NutritionGoalsSchema>;

export const UpdateNutritionGoalsSchema = z.object({
  bodyWeightKg: z.number().positive().optional(),
  targetKcal: z.number().positive().optional(),
  proteinPerKg: z.number().min(0).optional(),
  carbsPerKg: z.number().min(0).optional(),
  fatPerKg: z.number().min(0).optional(),
  fiberG: z.number().min(0).optional(),
});
export type UpdateNutritionGoalsInput = z.infer<typeof UpdateNutritionGoalsSchema>;

export const DietGoalTypeSchema = z.enum(['cutting', 'reverse', 'maintenance', 'bulking', 'custom']);
export type DietGoalType = z.infer<typeof DietGoalTypeSchema>;

export const DietPerKgSchema = z.object({
  kcal: z.number(),
  proteinG: z.number(),
  carbsG: z.number(),
  fatG: z.number(),
});
export type DietPerKg = z.infer<typeof DietPerKgSchema>;
