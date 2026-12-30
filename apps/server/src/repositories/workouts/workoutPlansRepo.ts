import type { UpdateWorkoutPlanInput, WorkoutPlan } from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import { withTransaction } from '../../db/index.js';
import type { ExercisesRepository } from './exercisesRepo.js';
import type { CreateWorkoutPlanRepoInput } from './types.js';
import type { WorkoutLayersRepository } from './workoutLayersRepo.js';
import type { WorkoutSessionsRepository } from './workoutSessionsRepo.js';

/**
 * Repositório dedicado aos planos/divisões de treino (`workout_plans`)
 * e à sua agenda semanal (`workout_plan_schedule`).
 */
export class WorkoutPlansRepository {
  constructor(
    private readonly db: Db,
    private readonly exercisesRepo: ExercisesRepository,
    private readonly sessionsRepo: WorkoutSessionsRepository,
    private readonly layersRepo: WorkoutLayersRepository
  ) {}

  listPlans(): WorkoutPlan[] {
    const planRows = this.db
      .prepare('SELECT * FROM workout_plans ORDER BY active DESC, created_at ASC')
      .all() as Array<{
      id: string;
      name: string;
      subtitle: string;
      active: number;
      active_layer_id: string | null;
      folder_id: string | null;
      created_at: string;
      updated_at: string;
    }>;

    const exercisesMap = new Map(this.exercisesRepo.listExercises().map((e) => [e.id, e]));
    const sessionsByPlan = this.sessionsRepo.loadAllSessionsMap(exercisesMap);
    const layersByPlan = this.layersRepo.loadAllLayersMap(exercisesMap);
    const scheduleByPlan = this.loadAllSchedulesMap();

    return planRows.map((p) => ({
      id: p.id,
      name: p.name,
      subtitle: p.subtitle,
      active: Boolean(p.active),
      activeLayerId: p.active_layer_id ?? null,
      folderId: p.folder_id ?? null,
      weekSchedule: scheduleByPlan.get(p.id) ?? {
        seg: null,
        ter: null,
        qua: null,
        qui: null,
        sex: null,
        sab: null,
        dom: null,
      },
      sessions: sessionsByPlan.get(p.id) ?? [],
      layers: layersByPlan.get(p.id) ?? [],
      createdAt: p.created_at,
      updatedAt: p.updated_at,
    }));
  }

  getPlanById(id: string): WorkoutPlan | null {
    return this.listPlans().find((p) => p.id === id) ?? null;
  }

  createPlan(input: CreateWorkoutPlanRepoInput): WorkoutPlan {
    const now = new Date().toISOString();
    withTransaction(this.db, () => {
      if (input.active) {
        this.db.prepare('UPDATE workout_plans SET active = 0').run();
      }
      this.db
        .prepare(
          'INSERT INTO workout_plans (id, name, subtitle, active, active_layer_id, folder_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        )
        .run(
          input.id,
          input.name,
          input.subtitle,
          input.active ? 1 : 0,
          input.activeLayerId ?? null,
          input.folderId ?? null,
          now,
          now
        );

      const insSched = this.db.prepare(
        'INSERT OR REPLACE INTO workout_plan_schedule (plan_id, day_key, session_id) VALUES (?, ?, ?)'
      );
      for (const dayKey of ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom']) {
        insSched.run(input.id, dayKey, input.weekSchedule[dayKey] ?? null);
      }
    });
    return this.getPlanById(input.id)!;
  }

  updatePlan(id: string, patch: UpdateWorkoutPlanInput): WorkoutPlan | null {
    const existing = this.getPlanById(id);
    if (!existing) return null;
    const now = new Date().toISOString();

    withTransaction(this.db, () => {
      if (patch.active) {
        this.db.prepare('UPDATE workout_plans SET active = 0 WHERE id != ?').run(id);
      }
      const nextActiveLayerId =
        patch.activeLayerId !== undefined ? patch.activeLayerId : existing.activeLayerId;
      const nextFolderId = patch.folderId !== undefined ? patch.folderId : existing.folderId;
      this.db
        .prepare(
          'UPDATE workout_plans SET name = ?, subtitle = ?, active = ?, active_layer_id = ?, folder_id = ?, updated_at = ? WHERE id = ?'
        )
        .run(
          patch.name ?? existing.name,
          patch.subtitle ?? existing.subtitle,
          (patch.active ?? existing.active) ? 1 : 0,
          nextActiveLayerId,
          nextFolderId,
          now,
          id
        );

      if (patch.weekSchedule) {
        const insSched = this.db.prepare(
          'INSERT OR REPLACE INTO workout_plan_schedule (plan_id, day_key, session_id) VALUES (?, ?, ?)'
        );
        for (const [dayKey, sessionId] of Object.entries(patch.weekSchedule)) {
          insSched.run(id, dayKey, sessionId ?? null);
        }
      }
    });
    return this.getPlanById(id);
  }

  deletePlan(id: string): boolean {
    const info = this.db.prepare('DELETE FROM workout_plans WHERE id = ?').run(id);
    return Number(info.changes) > 0;
  }

  /**
   * Carrega a agenda semanal (`seg`–`dom`) de todos os planos em um mapa indexado por `planId`.
   */
  private loadAllSchedulesMap(): Map<string, Record<string, string | null>> {
    const rows = this.db
      .prepare('SELECT plan_id, day_key, session_id FROM workout_plan_schedule')
      .all() as Array<{ plan_id: string; day_key: string; session_id: string | null }>;

    const map = new Map<string, Record<string, string | null>>();
    for (const r of rows) {
      const sched = map.get(r.plan_id) ?? {
        seg: null,
        ter: null,
        qua: null,
        qui: null,
        sex: null,
        sab: null,
        dom: null,
      };
      sched[r.day_key] = r.session_id;
      map.set(r.plan_id, sched);
    }
    return map;
  }
}
