import {
  searchExercises,
  type Exercise,
  type ExerciseSearchFilters,
  type ExerciseSecondaryMuscle,
  type MuscleGroup,
  type MuscleRegion,
  type UpdateMuscleTargetsInput,
} from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import { withTransaction } from '../../db/index.js';

/**
 * Repositório dedicado aos grupos musculares (`muscle_groups`) e ao catálogo
 * offline de exercícios (`exercises` + `exercise_secondary_muscles`).
 */
export class ExercisesRepository {
  constructor(private readonly db: Db) {}

  listMuscleGroups(): MuscleGroup[] {
    const rows = this.db
      .prepare('SELECT * FROM muscle_groups ORDER BY sort_order ASC, name ASC')
      .all() as Array<{
      id: string;
      name: string;
      region: string;
      min_sets: number;
      max_sets: number;
      sort_order: number;
    }>;
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      region: r.region as MuscleRegion,
      minSets: Number(r.min_sets),
      maxSets: Number(r.max_sets),
      sortOrder: Number(r.sort_order),
    }));
  }

  updateMuscleTargets(items: UpdateMuscleTargetsInput): MuscleGroup[] {
    withTransaction(this.db, () => {
      const stmt = this.db.prepare(
        'UPDATE muscle_groups SET min_sets = ?, max_sets = ? WHERE id = ?'
      );
      for (const item of items) {
        stmt.run(item.minSets, item.maxSets, item.id);
      }
    });
    return this.listMuscleGroups();
  }

  listExercises(filters?: ExerciseSearchFilters): Exercise[] {
    const where: string[] = [];
    const params: Array<string | number> = [];

    if (filters?.muscleId) {
      where.push(
        '(primary_muscle_id = ? OR id IN (SELECT exercise_id FROM exercise_secondary_muscles WHERE muscle_group_id = ?))'
      );
      params.push(filters.muscleId, filters.muscleId);
    }
    if (filters?.performedOnly) {
      where.push('performed = 1');
    }

    const sql = `SELECT * FROM exercises ${where.length ? 'WHERE ' + where.join(' AND ') : ''} ORDER BY performed DESC, name ASC`;
    const rows = this.db.prepare(sql).all(...params) as Array<{
      id: string;
      name: string;
      primary_muscle_id: string;
      equipment: string;
      base_load_kg: number | null;
      default_sets: number;
      rep_range: string;
      notes: string;
      performed: number;
      is_custom: number;
    }>;

    const secRows = this.db
      .prepare('SELECT exercise_id, muscle_group_id, factor FROM exercise_secondary_muscles')
      .all() as Array<{ exercise_id: string; muscle_group_id: string; factor: number }>;

    const secMap = new Map<string, ExerciseSecondaryMuscle[]>();
    for (const s of secRows) {
      const list = secMap.get(s.exercise_id) ?? [];
      list.push({ muscleGroupId: s.muscle_group_id, factor: Number(s.factor) });
      secMap.set(s.exercise_id, list);
    }

    const hydrated = rows.map((r) => ({
      id: r.id,
      name: r.name,
      primaryMuscleId: r.primary_muscle_id,
      secondaryMuscles: secMap.get(r.id) ?? [],
      equipment: r.equipment,
      baseLoadKg: r.base_load_kg === null ? null : Number(r.base_load_kg),
      defaultSets: Number(r.default_sets),
      repRange: r.rep_range,
      notes: r.notes,
      performed: Boolean(r.performed),
      isCustom: Boolean(r.is_custom),
    }));

    const searchTerm = filters?.search?.trim();
    if (!searchTerm) return hydrated;

    const muscleNamesById = new Map(this.listMuscleGroups().map((m) => [m.id, m.name]));
    return searchExercises(hydrated, {
      query: searchTerm,
      muscleNamesById,
    });
  }

  getExerciseById(id: string): Exercise | null {
    const r = this.db.prepare('SELECT * FROM exercises WHERE id = ?').get(id) as
      | {
          id: string;
          name: string;
          primary_muscle_id: string;
          equipment: string;
          base_load_kg: number | null;
          default_sets: number;
          rep_range: string;
          notes: string;
          performed: number;
          is_custom: number;
        }
      | undefined;
    if (!r) return null;

    const secRows = this.db
      .prepare('SELECT muscle_group_id, factor FROM exercise_secondary_muscles WHERE exercise_id = ?')
      .all(id) as Array<{ muscle_group_id: string; factor: number }>;

    return {
      id: r.id,
      name: r.name,
      primaryMuscleId: r.primary_muscle_id,
      secondaryMuscles: secRows.map((s) => ({
        muscleGroupId: s.muscle_group_id,
        factor: Number(s.factor),
      })),
      equipment: r.equipment,
      baseLoadKg: r.base_load_kg === null ? null : Number(r.base_load_kg),
      defaultSets: Number(r.default_sets),
      repRange: r.rep_range,
      notes: r.notes,
      performed: Boolean(r.performed),
      isCustom: Boolean(r.is_custom),
    };
  }

  createExercise(ex: Exercise): Exercise {
    withTransaction(this.db, () => {
      this.db
        .prepare(
          `INSERT INTO exercises
           (id, name, primary_muscle_id, equipment, base_load_kg, default_sets, rep_range, notes, performed, is_custom)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          ex.id,
          ex.name,
          ex.primaryMuscleId,
          ex.equipment,
          ex.baseLoadKg,
          ex.defaultSets,
          ex.repRange,
          ex.notes,
          ex.performed ? 1 : 0,
          ex.isCustom ? 1 : 0
        );

      const insSec = this.db.prepare(
        'INSERT OR REPLACE INTO exercise_secondary_muscles (exercise_id, muscle_group_id, factor) VALUES (?, ?, ?)'
      );
      for (const s of ex.secondaryMuscles) {
        if (s.muscleGroupId !== ex.primaryMuscleId) {
          insSec.run(ex.id, s.muscleGroupId, s.factor);
        }
      }
    });
    return this.getExerciseById(ex.id)!;
  }

  updateExercise(ex: Exercise): Exercise {
    withTransaction(this.db, () => {
      this.db
        .prepare(
          `UPDATE exercises
           SET name = ?, primary_muscle_id = ?, equipment = ?, base_load_kg = ?, default_sets = ?, rep_range = ?, notes = ?, performed = ?
           WHERE id = ?`
        )
        .run(
          ex.name,
          ex.primaryMuscleId,
          ex.equipment,
          ex.baseLoadKg,
          ex.defaultSets,
          ex.repRange,
          ex.notes,
          ex.performed ? 1 : 0,
          ex.id
        );
      this.db.prepare('DELETE FROM exercise_secondary_muscles WHERE exercise_id = ?').run(ex.id);
      const insSec = this.db.prepare(
        'INSERT OR REPLACE INTO exercise_secondary_muscles (exercise_id, muscle_group_id, factor) VALUES (?, ?, ?)'
      );
      for (const s of ex.secondaryMuscles) {
        if (s.muscleGroupId !== ex.primaryMuscleId) {
          insSec.run(ex.id, s.muscleGroupId, s.factor);
        }
      }
    });
    return this.getExerciseById(ex.id)!;
  }

  deleteExercise(id: string): boolean {
    const info = this.db.prepare('DELETE FROM exercises WHERE id = ?').run(id);
    return Number(info.changes) > 0;
  }
}
