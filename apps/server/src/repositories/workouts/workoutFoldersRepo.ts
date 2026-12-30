import type { UpdateWorkoutFolderInput, WorkoutFolder } from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import { withTransaction } from '../../db/index.js';
import type { CreateWorkoutFolderRepoInput } from './types.js';

/**
 * Repositório dedicado às pastas de organização dos planos de treino (`workout_folders`).
 */
export class WorkoutFoldersRepository {
  constructor(private readonly db: Db) {}

  listFolders(): WorkoutFolder[] {
    const rows = this.db
      .prepare('SELECT * FROM workout_folders ORDER BY sort_order ASC, LOWER(name) ASC, created_at ASC')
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

  getFolderById(id: string): WorkoutFolder | null {
    const r = this.db.prepare('SELECT * FROM workout_folders WHERE id = ?').get(id) as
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

  createFolder(input: CreateWorkoutFolderRepoInput): WorkoutFolder {
    const now = new Date().toISOString();
    const maxRow = this.db
      .prepare('SELECT COALESCE(MAX(sort_order), -1) as m FROM workout_folders')
      .get() as { m: number };
    this.db
      .prepare(
        'INSERT INTO workout_folders (id, name, sort_order, created_at, updated_at) VALUES (?, ?, ?, ?, ?)'
      )
      .run(input.id, input.name, Number(maxRow.m) + 1, now, now);
    return this.getFolderById(input.id)!;
  }

  updateFolder(id: string, patch: UpdateWorkoutFolderInput): WorkoutFolder | null {
    const cur = this.getFolderById(id);
    if (!cur) return null;
    const now = new Date().toISOString();
    this.db
      .prepare('UPDATE workout_folders SET name = ?, sort_order = ?, updated_at = ? WHERE id = ?')
      .run(
        patch.name !== undefined ? patch.name : cur.name,
        patch.sortOrder !== undefined ? patch.sortOrder : cur.sortOrder,
        now,
        id
      );
    return this.getFolderById(id);
  }

  /**
   * Remove uma pasta de treinos mantendo todos os planos existentes na raiz (`folder_id = NULL`).
   */
  deleteFolder(id: string): boolean {
    let deleted = false;
    withTransaction(this.db, () => {
      this.db.prepare('UPDATE workout_plans SET folder_id = NULL WHERE folder_id = ?').run(id);
      const info = this.db.prepare('DELETE FROM workout_folders WHERE id = ?').run(id);
      deleted = Number(info.changes) > 0;
    });
    return deleted;
  }
}
