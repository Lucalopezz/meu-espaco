import { z } from 'zod';
import { TimeStringSchema } from '../calendar.js';
import { NutrientsSchema } from './foods.js';

export const DietMealItemSchema = z.object({
  id: z.string().min(1),
  itemType: z.enum(['food', 'recipe']),
  foodId: z.string().nullable().default(null),
  recipeId: z.string().nullable().default(null),
  grams: z.number().positive(),
  servings: z.number().positive().nullable().default(null),
  notes: z.string().default(''),
  sortOrder: z.number().int().default(0),
  label: z.string(),
  nutrients: NutrientsSchema,
});
export type DietMealItem = z.infer<typeof DietMealItemSchema>;

export const UpsertDietMealItemSchema = z.object({
  id: z.string().min(1).optional(),
  itemType: z.enum(['food', 'recipe']),
  foodId: z.string().nullable().optional().default(null),
  recipeId: z.string().nullable().optional().default(null),
  grams: z.number().positive().optional(),
  servings: z.number().positive().nullable().optional().default(null),
  notes: z.string().optional().default(''),
  sortOrder: z.number().int().optional(),
});
export type UpsertDietMealItemInput = z.input<typeof UpsertDietMealItemSchema>;

export const DietMealAlternativeSchema = z.object({
  id: z.string().min(1),
  mealId: z.string().min(1),
  name: z.string().trim().min(1),
  notes: z.string().default(''),
  sortOrder: z.number().int().default(0),
  items: z.array(DietMealItemSchema),
  totals: NutrientsSchema,
  deltaFromPrimary: NutrientsSchema,
});
export type DietMealAlternative = z.infer<typeof DietMealAlternativeSchema>;

export const UpsertDietMealAlternativeSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().trim().min(1),
  notes: z.string().optional().default(''),
  sortOrder: z.number().int().optional(),
  items: z.array(UpsertDietMealItemSchema).optional().default([]),
});
export type UpsertDietMealAlternativeInput = z.input<typeof UpsertDietMealAlternativeSchema>;

export const DietMealSchema = z.object({
  id: z.string().min(1),
  templateId: z.string().min(1),
  name: z.string().trim().min(1),
  suggestedTime: z.string().nullable().default(null),
  notes: z.string().default(''),
  sortOrder: z.number().int().default(0),
  items: z.array(DietMealItemSchema),
  totals: NutrientsSchema,
  alternatives: z.array(DietMealAlternativeSchema).default([]),
});
export type DietMeal = z.infer<typeof DietMealSchema>;

export const UpsertDietMealSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().trim().min(1),
  suggestedTime: TimeStringSchema.nullable().optional().default(null),
  notes: z.string().optional().default(''),
  sortOrder: z.number().int().optional(),
  items: z.array(UpsertDietMealItemSchema).optional().default([]),
  alternatives: z.array(UpsertDietMealAlternativeSchema).optional(),
});
export type UpsertDietMealInput = z.input<typeof UpsertDietMealSchema>;
