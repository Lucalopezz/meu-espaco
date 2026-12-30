import { z } from 'zod';

export const NutrientsSchema = z.object({
  kcal: z.number(),
  proteinG: z.number(),
  carbsG: z.number(),
  fatG: z.number(),
  fiberG: z.number(),
});
export type Nutrients = z.infer<typeof NutrientsSchema>;

export const FoodSourceSchema = z.enum(['taco', 'custom']);
export type FoodSource = z.infer<typeof FoodSourceSchema>;

export const FoodSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  category: z.string().default('Personalizado'),
  source: FoodSourceSchema,
  tacoId: z.number().int().nullable().default(null),
  kcal: z.number().min(0),
  proteinG: z.number().min(0),
  carbsG: z.number().min(0),
  fatG: z.number().min(0),
  fiberG: z.number().min(0).default(0),
  sodiumMg: z.number().min(0).default(0),
  servingSizeG: z.number().positive().default(100),
  servingLabel: z.string().default('100g'),
  notes: z.string().default(''),
});
export type Food = z.infer<typeof FoodSchema>;

export const CreateFoodSchema = z.object({
  name: z.string().trim().min(1),
  category: z.string().optional().default('Personalizado'),
  kcal: z.number().min(0),
  proteinG: z.number().min(0),
  carbsG: z.number().min(0),
  fatG: z.number().min(0),
  fiberG: z.number().min(0).optional().default(0),
  sodiumMg: z.number().min(0).optional().default(0),
  servingSizeG: z.number().positive().optional().default(100),
  servingLabel: z.string().optional().default('100g'),
  notes: z.string().optional().default(''),
});
export type CreateFoodInput = z.input<typeof CreateFoodSchema>;

export const UpdateFoodSchema = CreateFoodSchema.partial();
export type UpdateFoodInput = z.input<typeof UpdateFoodSchema>;

export const RecipeIngredientInputSchema = z.object({
  foodId: z.string().min(1),
  grams: z.number().positive(),
});
export type RecipeIngredientInput = z.infer<typeof RecipeIngredientInputSchema>;

export const RecipeIngredientSchema = z.object({
  id: z.string().min(1),
  foodId: z.string().min(1),
  foodName: z.string(),
  grams: z.number().positive(),
  nutrients: NutrientsSchema,
});
export type RecipeIngredient = z.infer<typeof RecipeIngredientSchema>;

export const RecipeSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  category: z.string().default('Marmita / Receita'),
  servings: z.number().positive().default(1),
  notes: z.string().default(''),
  ingredients: z.array(RecipeIngredientSchema),
  totalGrams: z.number(),
  totals: NutrientsSchema,
  perServing: NutrientsSchema,
  per100g: NutrientsSchema,
});
export type Recipe = z.infer<typeof RecipeSchema>;

export const CreateRecipeSchema = z.object({
  name: z.string().trim().min(1),
  category: z.string().optional().default('Marmita / Receita'),
  servings: z.number().positive().optional().default(1),
  notes: z.string().optional().default(''),
  ingredients: z.array(RecipeIngredientInputSchema).min(1),
});
export type CreateRecipeInput = z.input<typeof CreateRecipeSchema>;

export const UpdateRecipeSchema = CreateRecipeSchema.partial();
export type UpdateRecipeInput = z.input<typeof UpdateRecipeSchema>;

export interface FoodSearchOptions {
  query?: string;
  category?: string;
  source?: FoodSource;
  limit?: number;
}
