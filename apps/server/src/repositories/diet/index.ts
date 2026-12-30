import type {
  DietFolder,
  Food,
  FoodSearchOptions,
  NutritionGoals,
  UpdateDietFolderInput,
  UpdateNutritionGoalsInput,
} from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import { DietMetaRepository } from './dietMetaRepo.js';
import { DietTemplatesRepository } from './dietTemplatesRepo.js';
import { FoodsRepository } from './foodsRepo.js';
import { RecipesRepository } from './recipesRepo.js';
import type {
  CreateDietFolderRepoInput,
  NutritionGoalsStore,
  RawDietTemplateRevisionRow,
  RawDietTemplateRow,
  RawRecipeRow,
  UpdateRevisionSnapshotInput,
} from './types.js';

export * from './types.js';
export { DietMetaRepository } from './dietMetaRepo.js';
export { DietTemplatesRepository } from './dietTemplatesRepo.js';
export { FoodsRepository } from './foodsRepo.js';
export { RecipesRepository } from './recipesRepo.js';

/**
 * Fachada de persistência do módulo Dieta & Nutrição que compõe os sub-repositórios
 * especializados (`foods`, `recipes`, `meta` e `templates`).
 */
export class DietRepository implements NutritionGoalsStore {
  readonly foods: FoodsRepository;
  readonly recipes: RecipesRepository;
  readonly meta: DietMetaRepository;
  readonly templates: DietTemplatesRepository;

  constructor(db: Db) {
    this.foods = new FoodsRepository(db);
    this.recipes = new RecipesRepository(db);
    this.meta = new DietMetaRepository(db);
    this.templates = new DietTemplatesRepository(db);
  }

  searchFoods(opts?: FoodSearchOptions): Food[] {
    return this.foods.searchFoods(opts);
  }

  listFoodCategories(): string[] {
    return this.foods.listFoodCategories();
  }

  getAllFoodsMap(): Map<string, Food> {
    return this.foods.getAllFoodsMap();
  }

  getFoodById(id: string): Food | null {
    return this.foods.getFoodById(id);
  }

  createFood(food: Food): Food {
    return this.foods.createFood(food);
  }

  updateFood(food: Food): Food {
    return this.foods.updateFood(food);
  }

  deleteFood(id: string): boolean {
    return this.foods.deleteFood(id);
  }

  listRawRecipes(): RawRecipeRow[] {
    return this.recipes.listRawRecipes();
  }

  getRawRecipeById(id: string): RawRecipeRow | null {
    return this.recipes.getRawRecipeById(id);
  }

  saveRecipe(recipe: RawRecipeRow, isUpdate: boolean): RawRecipeRow {
    return this.recipes.saveRecipe(recipe, isUpdate);
  }

  deleteRecipe(id: string): boolean {
    return this.recipes.deleteRecipe(id);
  }

  getGoals(): NutritionGoals {
    return this.meta.getGoals();
  }

  updateGoals(patch: UpdateNutritionGoalsInput): NutritionGoals {
    return this.meta.updateGoals(patch);
  }

  listFolders(): DietFolder[] {
    return this.meta.listFolders();
  }

  getFolderById(id: string): DietFolder | null {
    return this.meta.getFolderById(id);
  }

  createFolder(input: CreateDietFolderRepoInput): DietFolder {
    return this.meta.createFolder(input);
  }

  updateFolder(id: string, patch: UpdateDietFolderInput): DietFolder | null {
    return this.meta.updateFolder(id, patch);
  }

  deleteFolder(id: string): boolean {
    return this.meta.deleteFolder(id);
  }

  listRawTemplates(): RawDietTemplateRow[] {
    return this.templates.listRawTemplates();
  }

  getRawTemplateById(id: string): RawDietTemplateRow | null {
    return this.templates.getRawTemplateById(id);
  }

  saveTemplate(tpl: RawDietTemplateRow, isUpdate: boolean, replaceMeals: boolean): RawDietTemplateRow {
    return this.templates.saveTemplate(tpl, isUpdate, replaceMeals);
  }

  addRevision(revision: RawDietTemplateRevisionRow): void {
    this.templates.addRevision(revision);
  }

  updateRevisionSnapshot(
    templateId: string,
    revisionId: string,
    snapshot: UpdateRevisionSnapshotInput
  ): void {
    this.templates.updateRevisionSnapshot(templateId, revisionId, snapshot);
  }

  deleteRevision(templateId: string, revisionId: string): boolean {
    return this.templates.deleteRevision(templateId, revisionId);
  }

  deleteTemplate(id: string): boolean {
    return this.templates.deleteTemplate(id);
  }
}
