import { z } from 'zod';
import { NutrientsSchema } from './foods.js';
import { DietGoalTypeSchema, DietPerKgSchema } from './goals.js';
import { DietMealSchema, UpsertDietMealSchema } from './meals.js';

export const DietTemplateRevisionSchema = z.object({
  id: z.string().min(1),
  templateId: z.string().min(1),
  versionNumber: z.number().int().min(1),
  label: z.string().trim().min(1),
  notes: z.string().default(''),
  totals: NutrientsSchema,
  perKg: DietPerKgSchema,
  deltaFromPrevious: NutrientsSchema.nullable().default(null),
  meals: z.array(DietMealSchema),
  createdAt: z.string(),
});
export type DietTemplateRevision = z.infer<typeof DietTemplateRevisionSchema>;

export const CreateDietProgressionSchema = z.object({
  label: z.string().trim().min(1),
  notes: z.string().optional().default(''),
  initialBaselineLabel: z.string().trim().min(1).optional(),
  meals: z.array(UpsertDietMealSchema).optional(),
});
export type CreateDietProgressionInput = z.input<typeof CreateDietProgressionSchema>;

export const RestoreDietRevisionSchema = z.object({
  label: z.string().trim().min(1).optional(),
  notes: z.string().optional().default(''),
});
export type RestoreDietRevisionInput = z.input<typeof RestoreDietRevisionSchema>;

export const DietFolderSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  sortOrder: z.number().int().default(0),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type DietFolder = z.infer<typeof DietFolderSchema>;

export const CreateDietFolderSchema = z.object({
  name: z.string().trim().min(1),
});
export type CreateDietFolderInput = z.input<typeof CreateDietFolderSchema>;

export const UpdateDietFolderSchema = z.object({
  name: z.string().trim().min(1).optional(),
  sortOrder: z.number().int().optional(),
});
export type UpdateDietFolderInput = z.input<typeof UpdateDietFolderSchema>;

export const DietTemplateSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  subtitle: z.string().default(''),
  goalType: DietGoalTypeSchema.default('custom'),
  color: z.string().default('#e67c00'),
  active: z.boolean().default(false),
  visible: z.boolean().default(true),
  notes: z.string().default(''),
  currentStageLabel: z.string().default(''),
  activeRevisionId: z.string().nullable().default(null),
  folderId: z.string().nullable().default(null),
  meals: z.array(DietMealSchema),
  totals: NutrientsSchema,
  perKg: DietPerKgSchema,
  revisions: z.array(DietTemplateRevisionSchema).default([]),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type DietTemplate = z.infer<typeof DietTemplateSchema>;

export const CreateDietTemplateSchema = z.object({
  name: z.string().trim().min(1),
  subtitle: z.string().optional().default(''),
  goalType: DietGoalTypeSchema.optional().default('custom'),
  color: z.string().optional().default('#e67c00'),
  active: z.boolean().optional().default(false),
  visible: z.boolean().optional().default(true),
  notes: z.string().optional().default(''),
  currentStageLabel: z.string().optional().default(''),
  folderId: z.string().nullable().optional().default(null),
  meals: z.array(UpsertDietMealSchema).optional().default([]),
});
export type CreateDietTemplateInput = z.input<typeof CreateDietTemplateSchema>;

export const UpdateDietTemplateSchema = z.object({
  name: z.string().trim().min(1).optional(),
  subtitle: z.string().optional(),
  goalType: DietGoalTypeSchema.optional(),
  color: z.string().optional(),
  active: z.boolean().optional(),
  visible: z.boolean().optional(),
  notes: z.string().optional(),
  currentStageLabel: z.string().optional(),
  activeRevisionId: z.string().nullable().optional(),
  folderId: z.string().nullable().optional(),
  meals: z.array(UpsertDietMealSchema).optional(),
});
export type UpdateDietTemplateInput = z.input<typeof UpdateDietTemplateSchema>;
