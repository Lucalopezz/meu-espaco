import type {
  DietGoalType,
  NutritionGoals,
  UpdateNutritionGoalsInput,
} from '@meu-espaco/shared';

export interface CreateDietFolderRepoInput {
  id: string;
  name: string;
}

/**
 * Contrato enxuto (ISP) para leitura e atualização das metas nutricionais globais,
 * consumido por serviços que não precisam depender do repositório completo de dietas
 * (ex.: `ProfileService`).
 */
export interface NutritionGoalsStore {
  getGoals(): NutritionGoals;
  updateGoals(patch: UpdateNutritionGoalsInput): NutritionGoals;
}

export interface RawRecipeIngredientRow {
  id: string;
  foodId: string;
  grams: number;
}

export interface RawRecipeRow {
  id: string;
  name: string;
  category: string;
  servings: number;
  notes: string;
  ingredients: RawRecipeIngredientRow[];
}

export interface RawDietMealItemRow {
  id: string;
  itemType: 'food' | 'recipe';
  foodId: string | null;
  recipeId: string | null;
  grams: number;
  servings: number | null;
  notes: string;
  sortOrder: number;
}

export interface RawDietMealAlternativeRow {
  id: string;
  mealId: string;
  name: string;
  notes: string;
  sortOrder: number;
  items: RawDietMealItemRow[];
}

export interface RawDietMealRow {
  id: string;
  templateId: string;
  name: string;
  suggestedTime: string | null;
  notes: string;
  sortOrder: number;
  items: RawDietMealItemRow[];
  alternatives: RawDietMealAlternativeRow[];
}

export interface RawDietTemplateRevisionRow {
  id: string;
  templateId: string;
  versionNumber: number;
  label: string;
  notes: string;
  snapshotJson: string;
  totalsKcal: number;
  totalsProteinG: number;
  totalsCarbsG: number;
  totalsFatG: number;
  totalsFiberG: number;
  createdAt: string;
}

export interface RawDietTemplateRow {
  id: string;
  name: string;
  subtitle: string;
  goalType: DietGoalType;
  color: string;
  active: boolean;
  visible: boolean;
  notes: string;
  currentStageLabel: string;
  activeRevisionId: string | null;
  folderId: string | null;
  createdAt: string;
  updatedAt: string;
  meals: RawDietMealRow[];
  revisions: RawDietTemplateRevisionRow[];
}

export interface UpdateRevisionSnapshotInput {
  snapshotJson: string;
  totalsKcal: number;
  totalsProteinG: number;
  totalsCarbsG: number;
  totalsFatG: number;
  totalsFiberG: number;
}

export type FoodDbRow = {
  id: string;
  name: string;
  category: string;
  source: string;
  taco_id: number | null;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number;
  sodium_mg: number;
  serving_size_g: number;
  serving_label: string;
  notes: string;
};
