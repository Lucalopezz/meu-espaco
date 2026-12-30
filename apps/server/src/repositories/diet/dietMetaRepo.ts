import type {
  DietFolder,
  NutritionGoals,
  UpdateDietFolderInput,
  UpdateNutritionGoalsInput,
} from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import { withTransaction } from '../../db/index.js';
import type { CreateDietFolderRepoInput, NutritionGoalsStore } from './types.js';

/**
 * Repositório dedicado às metas nutricionais globais (`nutrition_goals`)
 * e às pastas de organização de dietas (`diet_folders`).
 */
export class DietMetaRepository implements NutritionGoalsStore {
  constructor(private readonly db: Db) {}

  getGoals(): NutritionGoals {
    const row = this.db.prepare('SELECT * FROM nutrition_goals WHERE id = 1').get() as {
      body_weight_kg: number;
      target_kcal: number;
      protein_per_kg: number;
      carbs_per_kg: number;
      fat_per_kg: number;
      fiber_g: number;
    };
    const w = Number(row.body_weight_kg);
    return {
      bodyWeightKg: w,
      targetKcal: Number(row.target_kcal),
      proteinPerKg: Number(row.protein_per_kg),
      carbsPerKg: Number(row.carbs_per_kg),
      fatPerKg: Number(row.fat_per_kg),
      fiberG: Number(row.fiber_g),
      targetProteinG: Math.round(w * Number(row.protein_per_kg)),
      targetCarbsG: Math.round(w * Number(row.carbs_per_kg)),
      targetFatG: Math.round(w * Number(row.fat_per_kg)),
    };
  }

  updateGoals(patch: UpdateNutritionGoalsInput): NutritionGoals {
    const cur = this.getGoals();
    const merged = { ...cur, ...patch };
    this.db
      .prepare(
        `UPDATE nutrition_goals
         SET body_weight_kg = ?, target_kcal = ?, protein_per_kg = ?, carbs_per_kg = ?, fat_per_kg = ?, fiber_g = ?
         WHERE id = 1`
      )
      .run(
        merged.bodyWeightKg,
        merged.targetKcal,
        merged.proteinPerKg,
        merged.carbsPerKg,
        merged.fatPerKg,
        merged.fiberG
      );
    return this.getGoals();
  }

  listFolders(): DietFolder[] {
    const rows = this.db
      .prepare('SELECT * FROM diet_folders ORDER BY sort_order ASC, LOWER(name) ASC, created_at ASC')
      .all() as Array<{
      id: string;
      name: string;
      sort_order: number;
      created_at: string;
      updated_at: string;
    }>;
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      sortOrder: Number(r.sort_order),
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  getFolderById(id: string): DietFolder | null {
    const r = this.db.prepare('SELECT * FROM diet_folders WHERE id = ?').get(id) as
      | {
          id: string;
          name: string;
          sort_order: number;
          created_at: string;
          updated_at: string;
        }
      | undefined;
    if (!r) return null;
    return {
      id: r.id,
      name: r.name,
      sortOrder: Number(r.sort_order),
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  }

  createFolder(input: CreateDietFolderRepoInput): DietFolder {
    const now = new Date().toISOString();
    const maxRow = this.db
      .prepare('SELECT COALESCE(MAX(sort_order), -1) as m FROM diet_folders')
      .get() as { m: number };
    this.db
      .prepare(
        'INSERT INTO diet_folders (id, name, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
      )
      .run(input.id, input.name, Number(maxRow.m) + 1, now, now);
    return this.getFolderById(input.id)!;
  }

  updateFolder(id: string, patch: UpdateDietFolderInput): DietFolder | null {
    const cur = this.getFolderById(id);
    if (!cur) return null;
    const now = new Date().toISOString();
    this.db
      .prepare('UPDATE diet_folders SET name = ?, sort_order = ?, updated_at = ? WHERE id = ?')
      .run(
        patch.name !== undefined ? patch.name : cur.name,
        patch.sortOrder !== undefined ? patch.sortOrder : cur.sortOrder,
        now,
        id
      );
    return this.getFolderById(id);
  }

  /**
   * Remove uma pasta de dietas mantendo todas as dietas existentes na raiz (`folder_id = NULL`).
   */
  deleteFolder(id: string): boolean {
    let deleted = false;
    withTransaction(this.db, () => {
      this.db.prepare('UPDATE diet_templates SET folder_id = NULL WHERE folder_id = ?').run(id);
      const info = this.db.prepare('DELETE FROM diet_folders WHERE id = ?').run(id);
      deleted = Number(info.changes) > 0;
    });
    return deleted;
  }
}
