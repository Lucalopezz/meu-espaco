import type { Food, FoodSearchOptions, FoodSource } from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import { buildFtsPrefixQuery } from '../../utils/fts.js';
import type { FoodDbRow } from './types.js';

/**
 * Converte uma linha crua da tabela `foods` (snake_case do SQLite) para o objeto
 * de domínio `Food` (camelCase), garantindo coerção numérica segura.
 */
function mapFoodRow(r: FoodDbRow): Food {
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    source: r.source as FoodSource,
    tacoId: r.taco_id === null ? null : Number(r.taco_id),
    kcal: Number(r.kcal),
    proteinG: Number(r.protein_g),
    carbsG: Number(r.carbs_g),
    fatG: Number(r.fat_g),
    fiberG: Number(r.fiber_g),
    sodiumMg: Number(r.sodium_mg),
    servingSizeG: Number(r.serving_size_g),
    servingLabel: r.serving_label,
    notes: r.notes,
  };
}

/**
 * Repositório dedicado ao catálogo de alimentos (`foods`) e busca full-text (`foods_fts`).
 */
export class FoodsRepository {
  constructor(private readonly db: Db) {}

  /**
   * Busca alimentos por texto via FTS5 (priorizando alimentos personalizados e relevância BM25)
   * com filtros opcionais de categoria, origem (`taco`/`custom`) e limite.
   */
  searchFoods(opts?: FoodSearchOptions): Food[] {
    const limit = Math.min(200, Math.max(1, opts?.limit ?? 60));
    const where: string[] = [];
    const params: Array<string | number> = [];

    if (opts?.category) {
      where.push('f.category = ?');
      params.push(opts.category);
    }
    if (opts?.source) {
      where.push('f.source = ?');
      params.push(opts.source);
    }

    const ftsQuery = opts?.query ? buildFtsPrefixQuery(opts.query) : null;

    if (ftsQuery) {
      const extraWhere = where.length ? `AND ${where.join(' AND ')}` : '';
      const sql = `
        SELECT f.*
        FROM foods_fts fts
        JOIN foods f ON f.id = fts.food_id
        WHERE foods_fts MATCH ? ${extraWhere}
        ORDER BY CASE WHEN f.source = 'custom' THEN 0 ELSE 1 END, bm25(foods_fts), LENGTH(f.name) ASC
        LIMIT ?
      `;
      const rows = this.db.prepare(sql).all(ftsQuery, ...params, limit) as FoodDbRow[];
      return rows.map(mapFoodRow);
    }

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const sql = `
      SELECT f.*
      FROM foods f
      ${whereClause}
      ORDER BY CASE WHEN f.source = 'custom' THEN 0 ELSE 1 END, f.name ASC
      LIMIT ?
    `;
    const rows = this.db.prepare(sql).all(...params, limit) as FoodDbRow[];
    return rows.map(mapFoodRow);
  }

  listFoodCategories(): string[] {
    const rows = this.db
      .prepare('SELECT DISTINCT category FROM foods ORDER BY category ASC')
      .all() as Array<{ category: string }>;
    return rows.map((r) => r.category);
  }

  getAllFoodsMap(): Map<string, Food> {
    const rows = this.db.prepare('SELECT * FROM foods').all() as FoodDbRow[];
    return new Map(rows.map((r) => [r.id, mapFoodRow(r)]));
  }

  getFoodById(id: string): Food | null {
    const row = this.db.prepare('SELECT * FROM foods WHERE id = ?').get(id) as
      | FoodDbRow
      | undefined;
    return row ? mapFoodRow(row) : null;
  }

  createFood(food: Food): Food {
    this.db
      .prepare(
        `INSERT INTO foods
         (id, name, category, source, taco_id, kcal, protein_g, carbs_g, fat_g, fiber_g, sodium_mg, serving_size_g, serving_label, notes)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        food.id,
        food.name,
        food.category,
        food.source,
        food.tacoId,
        food.kcal,
        food.proteinG,
        food.carbsG,
        food.fatG,
        food.fiberG,
        food.sodiumMg,
        food.servingSizeG,
        food.servingLabel,
        food.notes
      );
    return this.getFoodById(food.id)!;
  }

  updateFood(food: Food): Food {
    this.db
      .prepare(
        `UPDATE foods
         SET name = ?, category = ?, kcal = ?, protein_g = ?, carbs_g = ?, fat_g = ?, fiber_g = ?, sodium_mg = ?, serving_size_g = ?, serving_label = ?, notes = ?
         WHERE id = ?`
      )
      .run(
        food.name,
        food.category,
        food.kcal,
        food.proteinG,
        food.carbsG,
        food.fatG,
        food.fiberG,
        food.sodiumMg,
        food.servingSizeG,
        food.servingLabel,
        food.notes,
        food.id
      );
    return this.getFoodById(food.id)!;
  }

  deleteFood(id: string): boolean {
    const info = this.db.prepare('DELETE FROM foods WHERE id = ?').run(id);
    return Number(info.changes) > 0;
  }
}
