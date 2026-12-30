import type { Db } from '../../db/index.js';
import { withTransaction } from '../../db/index.js';
import type { RawRecipeRow } from './types.js';

/**
 * Repositório dedicado às receitas/marmitas compostas (`recipes`) e seus ingredientes (`recipe_ingredients`).
 */
export class RecipesRepository {
  constructor(private readonly db: Db) {}

  listRawRecipes(): RawRecipeRow[] {
    const recRows = this.db.prepare('SELECT * FROM recipes ORDER BY name ASC').all() as Array<{
      id: string;
      name: string;
      category: string;
      servings: number;
      notes: string;
    }>;
    const ingRows = this.db
      .prepare('SELECT * FROM recipe_ingredients ORDER BY id ASC')
      .all() as Array<{ id: string; recipe_id: string; food_id: string; grams: number }>;

    const ingMap = new Map<string, RawRecipeRow['ingredients']>();
    for (const i of ingRows) {
      const list = ingMap.get(i.recipe_id) ?? [];
      list.push({ id: i.id, foodId: i.food_id, grams: Number(i.grams) });
      ingMap.set(i.recipe_id, list);
    }

    return recRows.map((r) => ({
      id: r.id,
      name: r.name,
      category: r.category,
      servings: Number(r.servings),
      notes: r.notes,
      ingredients: ingMap.get(r.id) ?? [],
    }));
  }

  getRawRecipeById(id: string): RawRecipeRow | null {
    return this.listRawRecipes().find((r) => r.id === id) ?? null;
  }

  saveRecipe(recipe: RawRecipeRow, isUpdate: boolean): RawRecipeRow {
    withTransaction(this.db, () => {
      if (isUpdate) {
        this.db
          .prepare('UPDATE recipes SET name = ?, category = ?, servings = ?, notes = ? WHERE id = ?')
          .run(recipe.name, recipe.category, recipe.servings, recipe.notes, recipe.id);
        this.db.prepare('DELETE FROM recipe_ingredients WHERE recipe_id = ?').run(recipe.id);
      } else {
        this.db
          .prepare('INSERT INTO recipes (id, name, category, servings, notes) VALUES (?, ?, ?, ?, ?)')
          .run(recipe.id, recipe.name, recipe.category, recipe.servings, recipe.notes);
      }

      const ins = this.db.prepare(
        'INSERT INTO recipe_ingredients (id, recipe_id, food_id, grams) VALUES (?, ?, ?, ?)'
      );
      for (const ing of recipe.ingredients) {
        ins.run(ing.id, recipe.id, ing.foodId, ing.grams);
      }
    });
    return this.getRawRecipeById(recipe.id)!;
  }

  deleteRecipe(id: string): boolean {
    const info = this.db.prepare('DELETE FROM recipes WHERE id = ?').run(id);
    return Number(info.changes) > 0;
  }
}
