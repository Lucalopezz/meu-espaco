import type {
  Exercise,
  SessionWithPlanName,
  WorkoutSession,
  WorkoutSessionExercise,
} from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import { withTransaction } from '../../db/index.js';
import { parseSetBlocksJson, serializeSetBlocksJson } from '../../utils/workoutVolume.js';
import type { ExercisesRepository } from './exercisesRepo.js';
import type { CreateWorkoutSessionRepoInput, UpdateWorkoutSessionRepoInput } from './types.js';

/**
 * Repositório dedicado às sessões de treino (`workout_sessions`) e aos exercícios
 * prescritos em cada sessão (`workout_session_exercises`), incluindo a reconciliação
 * de vínculos de camadas de volume ao editar sessões.
 */
export class WorkoutSessionsRepository {
  constructor(
    private readonly db: Db,
    private readonly exercisesRepo: ExercisesRepository
  ) {}

  getSessionById(sessionId: string): SessionWithPlanName | null {
    const row = this.db
      .prepare(
        `SELECT ws.*, wp.name as plan_name
         FROM workout_sessions ws
         JOIN workout_plans wp ON wp.id = ws.plan_id
         WHERE ws.id = ?`
      )
      .get(sessionId) as
      | {
          id: string;
          plan_id: string;
          name: string;
          subtitle: string;
          color: string;
          sort_order: number;
          plan_name: string;
        }
      | undefined;
    if (!row) return null;

    const exercisesMap = new Map(this.exercisesRepo.listExercises().map((e) => [e.id, e]));
    const seRows = this.db
      .prepare('SELECT * FROM workout_session_exercises WHERE session_id = ? ORDER BY sort_order ASC')
      .all(sessionId) as Array<{
      id: string;
      exercise_id: string;
      sets: number;
      rep_range: string;
      set_blocks_json: string | null;
      base_load_kg: number | null;
      rest_seconds: number;
      notes: string;
      sort_order: number;
    }>;

    return {
      planName: row.plan_name,
      session: {
        id: row.id,
        planId: row.plan_id,
        name: row.name,
        subtitle: row.subtitle,
        color: row.color,
        sortOrder: Number(row.sort_order),
        exercises: seRows.map((e) => ({
          id: e.id,
          exerciseId: e.exercise_id,
          sets: Number(e.sets),
          repRange: e.rep_range,
          setBlocks: parseSetBlocksJson(e.set_blocks_json, Number(e.sets), e.rep_range),
          baseLoadKg: e.base_load_kg === null ? null : Number(e.base_load_kg),
          restSeconds: Number(e.rest_seconds),
          notes: e.notes,
          sortOrder: Number(e.sort_order),
          exercise: exercisesMap.get(e.exercise_id),
        })),
      },
    };
  }

  createSession(planId: string, session: CreateWorkoutSessionRepoInput): WorkoutSession {
    withTransaction(this.db, () => {
      const maxRow = this.db
        .prepare('SELECT COALESCE(MAX(sort_order), -1) as m FROM workout_sessions WHERE plan_id = ?')
        .get(planId) as { m: number };

      this.db
        .prepare(
          'INSERT INTO workout_sessions (id, plan_id, name, subtitle, color, sort_order) VALUES (?, ?, ?, ?, ?, ?)'
        )
        .run(session.id, planId, session.name, session.subtitle, session.color, Number(maxRow.m) + 1);

      const insEx = this.db.prepare(
        `INSERT INTO workout_session_exercises
         (id, session_id, exercise_id, sets, rep_range, set_blocks_json, base_load_kg, rest_seconds, notes, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      );
      session.exercises.forEach((ex, idx) => {
        insEx.run(
          ex.id,
          session.id,
          ex.exerciseId,
          ex.sets,
          ex.repRange,
          serializeSetBlocksJson(ex.setBlocks),
          ex.baseLoadKg,
          ex.restSeconds,
          ex.notes,
          idx
        );
      });

      this.db
        .prepare('UPDATE workout_plans SET updated_at = ? WHERE id = ?')
        .run(new Date().toISOString(), planId);
    });
    return this.getSessionById(session.id)!.session;
  }

  /**
   * Atualiza os dados e os exercícios de uma sessão em transação, reconciliando
   * automaticamente itens `add_sets` em camadas de volume cujo `session_exercise_id`
   * tenha sido recriado mas cujo `exercise_id` permaneça presente na sessão.
   */
  updateSession(
    sessionId: string,
    patch: UpdateWorkoutSessionRepoInput
  ): WorkoutSession | null {
    const found = this.getSessionById(sessionId);
    if (!found) return null;
    const cur = found.session;

    withTransaction(this.db, () => {
      this.db
        .prepare(
          'UPDATE workout_sessions SET name = ?, subtitle = ?, color = ?, sort_order = ? WHERE id = ?'
        )
        .run(
          patch.name ?? cur.name,
          patch.subtitle ?? cur.subtitle,
          patch.color ?? cur.color,
          patch.sortOrder ?? cur.sortOrder,
          sessionId
        );

      if (patch.exercises) {
        this.db.prepare('DELETE FROM workout_session_exercises WHERE session_id = ?').run(sessionId);
        const insEx = this.db.prepare(
          `INSERT INTO workout_session_exercises
           (id, session_id, exercise_id, sets, rep_range, set_blocks_json, base_load_kg, rest_seconds, notes, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        );
        patch.exercises.forEach((ex, idx) => {
          insEx.run(
            ex.id,
            sessionId,
            ex.exerciseId,
            ex.sets,
            ex.repRange,
            serializeSetBlocksJson(ex.setBlocks),
            ex.baseLoadKg,
            ex.restSeconds,
            ex.notes,
            idx
          );
        });

        this.reconcileLayerLinksAfterSessionUpdate(sessionId, patch.exercises);
      }

      this.db
        .prepare('UPDATE workout_plans SET updated_at = ? WHERE id = ?')
        .run(new Date().toISOString(), cur.planId);
    });
    return this.getSessionById(sessionId)?.session ?? null;
  }

  deleteSession(sessionId: string): boolean {
    const info = this.db.prepare('DELETE FROM workout_sessions WHERE id = ?').run(sessionId);
    if (Number(info.changes) > 0) {
      this.db
        .prepare('UPDATE week_plan SET workout_session_id = NULL WHERE workout_session_id = ?')
        .run(sessionId);
      return true;
    }
    return false;
  }

  /**
   * Carrega todas as sessões e seus exercícios ordenados em um único mapa indexado
   * por `planId`, evitando consultas N+1 ao listar planos de treino.
   */
  loadAllSessionsMap(exercisesMap: Map<string, Exercise>): Map<string, WorkoutSession[]> {
    const sessionRows = this.db
      .prepare('SELECT * FROM workout_sessions ORDER BY sort_order ASC, id ASC')
      .all() as Array<{
      id: string;
      plan_id: string;
      name: string;
      subtitle: string;
      color: string;
      sort_order: number;
    }>;

    const seRows = this.db
      .prepare('SELECT * FROM workout_session_exercises ORDER BY sort_order ASC, id ASC')
      .all() as Array<{
      id: string;
      session_id: string;
      exercise_id: string;
      sets: number;
      rep_range: string;
      set_blocks_json: string | null;
      base_load_kg: number | null;
      rest_seconds: number;
      notes: string;
      sort_order: number;
    }>;

    const exBySession = new Map<string, WorkoutSessionExercise[]>();
    for (const e of seRows) {
      const list = exBySession.get(e.session_id) ?? [];
      list.push({
        id: e.id,
        exerciseId: e.exercise_id,
        sets: Number(e.sets),
        repRange: e.rep_range,
        setBlocks: parseSetBlocksJson(e.set_blocks_json, Number(e.sets), e.rep_range),
        baseLoadKg: e.base_load_kg === null ? null : Number(e.base_load_kg),
        restSeconds: Number(e.rest_seconds),
        notes: e.notes,
        sortOrder: Number(e.sort_order),
        exercise: exercisesMap.get(e.exercise_id),
      });
      exBySession.set(e.session_id, list);
    }

    const byPlan = new Map<string, WorkoutSession[]>();
    for (const s of sessionRows) {
      const list = byPlan.get(s.plan_id) ?? [];
      list.push({
        id: s.id,
        planId: s.plan_id,
        name: s.name,
        subtitle: s.subtitle,
        color: s.color,
        sortOrder: Number(s.sort_order),
        exercises: exBySession.get(s.id) ?? [],
      });
      byPlan.set(s.plan_id, list);
    }
    return byPlan;
  }

  /**
   * Atualiza `workout_layer_items.session_exercise_id` para ajustes `add_sets`
   * cujo alvo mudou de ID após edição da sessão, mas o mesmo `exercise_id` segue presente.
   */
  private reconcileLayerLinksAfterSessionUpdate(
    sessionId: string,
    updatedExercises: WorkoutSessionExercise[]
  ): void {
    const newIds = new Set(updatedExercises.map((ex) => ex.id));
    const byExerciseId = new Map<string, string>();
    for (const ex of updatedExercises) {
      if (!byExerciseId.has(ex.exerciseId)) {
        byExerciseId.set(ex.exerciseId, ex.id);
      }
    }

    const layerAddSets = this.db
      .prepare(
        `SELECT id, session_exercise_id, exercise_id
         FROM workout_layer_items
         WHERE session_id = ? AND action = 'add_sets' AND exercise_id IS NOT NULL`
      )
      .all(sessionId) as Array<{
      id: string;
      session_exercise_id: string | null;
      exercise_id: string;
    }>;

    const addedByOtherLayerIds = new Set(
      (
        this.db
          .prepare(
            `SELECT id FROM workout_layer_items WHERE session_id = ? AND action = 'add_exercise'`
          )
          .all(sessionId) as Array<{ id: string }>
      ).map((r) => r.id)
    );

    const updLayerItem = this.db.prepare(
      'UPDATE workout_layer_items SET session_exercise_id = ? WHERE id = ?'
    );
    for (const row of layerAddSets) {
      const curTarget = row.session_exercise_id;
      if (curTarget && (newIds.has(curTarget) || addedByOtherLayerIds.has(curTarget))) {
        continue;
      }
      const matchedNewId = byExerciseId.get(row.exercise_id);
      if (matchedNewId) {
        updLayerItem.run(matchedNewId, row.id);
      }
    }
  }
}
