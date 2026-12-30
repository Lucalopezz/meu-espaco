import type {
  Exercise,
  WorkoutLayerAction,
  WorkoutLayerItem,
  WorkoutVolumeLayer,
} from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import { withTransaction } from '../../db/index.js';
import {
  parseOptionalSetBlocksJson,
  parseSetBlocksJson,
  serializeSetBlocksJson,
} from '../../utils/workoutVolume.js';
import type { ExercisesRepository } from './exercisesRepo.js';
import type { CreateWorkoutLayerRepoInput, UpdateWorkoutLayerRepoInput } from './types.js';

/**
 * Serializa a coluna `set_blocks_json` de um item de camada de volume:
 * em `add_exercise` omite o JSON quando for bloco único padrão `work_set`,
 * enquanto em `add_sets` qualquer array não-vazio é sempre gravado para diferenciar
 * substituição explícita de blocos do modo delta (`NULL`).
 */
function serializeLayerItemSetBlocks(item: WorkoutLayerItem): string | null {
  if (item.action === 'add_exercise') {
    return serializeSetBlocksJson(item.setBlocks);
  }
  return item.setBlocks && item.setBlocks.length > 0 ? JSON.stringify(item.setBlocks) : null;
}

/**
 * Repositório dedicado às camadas de escalabilidade de volume (`workout_plan_layers`)
 * e seus ajustes (`workout_layer_items`).
 */
export class WorkoutLayersRepository {
  constructor(
    private readonly db: Db,
    private readonly exercisesRepo: ExercisesRepository
  ) {}

  getLayerById(layerId: string): WorkoutVolumeLayer | null {
    const row = this.db
      .prepare('SELECT * FROM workout_plan_layers WHERE id = ?')
      .get(layerId) as
      | {
          id: string;
          plan_id: string;
          name: string;
          description: string;
          sort_order: number;
        }
      | undefined;
    if (!row) return null;

    const exercisesMap = new Map(this.exercisesRepo.listExercises().map((e) => [e.id, e]));
    const itemRows = this.db
      .prepare('SELECT * FROM workout_layer_items WHERE layer_id = ? ORDER BY sort_order ASC, id ASC')
      .all(layerId) as Array<{
      id: string;
      session_id: string;
      action: string;
      session_exercise_id: string | null;
      exercise_id: string | null;
      sets_delta: number;
      rep_range: string;
      set_blocks_json: string | null;
      base_load_kg: number | null;
      rest_seconds: number;
      notes: string;
      insert_position: number | null;
      sort_order: number;
    }>;

    return {
      id: row.id,
      planId: row.plan_id,
      name: row.name,
      description: row.description,
      sortOrder: Number(row.sort_order),
      items: itemRows.map((i) => ({
        id: i.id,
        sessionId: i.session_id,
        action: i.action as WorkoutLayerAction,
        sessionExerciseId: i.session_exercise_id,
        exerciseId: i.exercise_id,
        setsDelta: Number(i.sets_delta),
        repRange: i.rep_range,
        setBlocks:
          i.action === 'add_exercise'
            ? parseSetBlocksJson(i.set_blocks_json, Number(i.sets_delta), i.rep_range)
            : parseOptionalSetBlocksJson(i.set_blocks_json),
        baseLoadKg: i.base_load_kg === null ? null : Number(i.base_load_kg),
        restSeconds: Number(i.rest_seconds),
        notes: i.notes,
        insertPosition:
          i.insert_position === null || i.insert_position === undefined
            ? null
            : Number(i.insert_position),
        sortOrder: Number(i.sort_order),
        exercise: i.exercise_id ? exercisesMap.get(i.exercise_id) : undefined,
      })),
    };
  }

  createLayer(planId: string, layer: CreateWorkoutLayerRepoInput): WorkoutVolumeLayer {
    withTransaction(this.db, () => {
      const maxRow = this.db
        .prepare('SELECT COALESCE(MAX(sort_order), 0) as m FROM workout_plan_layers WHERE plan_id = ?')
        .get(planId) as { m: number };

      this.db
        .prepare(
          'INSERT INTO workout_plan_layers (id, plan_id, name, description, sort_order) VALUES (?, ?, ?, ?, ?)'
        )
        .run(layer.id, planId, layer.name, layer.description, Number(maxRow.m) + 1);

      this.insertLayerItems(layer.id, layer.items);

      this.db
        .prepare('UPDATE workout_plans SET updated_at = ? WHERE id = ?')
        .run(new Date().toISOString(), planId);
    });
    return this.getLayerById(layer.id)!;
  }

  updateLayer(layerId: string, patch: UpdateWorkoutLayerRepoInput): WorkoutVolumeLayer | null {
    const cur = this.getLayerById(layerId);
    if (!cur) return null;

    withTransaction(this.db, () => {
      this.db
        .prepare(
          'UPDATE workout_plan_layers SET name = ?, description = ?, sort_order = ? WHERE id = ?'
        )
        .run(
          patch.name ?? cur.name,
          patch.description ?? cur.description,
          patch.sortOrder ?? cur.sortOrder,
          layerId
        );

      if (patch.items) {
        this.db.prepare('DELETE FROM workout_layer_items WHERE layer_id = ?').run(layerId);
        this.insertLayerItems(layerId, patch.items);
      }

      this.db
        .prepare('UPDATE workout_plans SET updated_at = ? WHERE id = ?')
        .run(new Date().toISOString(), cur.planId);
    });
    return this.getLayerById(layerId);
  }

  /**
   * Remove uma camada de volume e limpa ajustes dependentes em camadas posteriores
   * que apontavam para exercícios introduzidos por esta camada.
   */
  deleteLayer(layerId: string): boolean {
    const existing = this.getLayerById(layerId);
    if (!existing) return false;

    withTransaction(this.db, () => {
      this.db
        .prepare('UPDATE workout_plans SET active_layer_id = NULL WHERE active_layer_id = ?')
        .run(layerId);
      this.db
        .prepare(
          `DELETE FROM workout_layer_items
           WHERE session_exercise_id IN (
             SELECT id FROM workout_layer_items WHERE layer_id = ?
           )`
        )
        .run(layerId);
      this.db.prepare('DELETE FROM workout_plan_layers WHERE id = ?').run(layerId);
      this.db
        .prepare('UPDATE workout_plans SET updated_at = ? WHERE id = ?')
        .run(new Date().toISOString(), existing.planId);
    });
    return true;
  }

  /**
   * Carrega todas as camadas de escalabilidade de volume e seus ajustes em um
   * mapa indexado por `planId`, evitando consultas N+1 ao listar planos.
   */
  loadAllLayersMap(exercisesMap: Map<string, Exercise>): Map<string, WorkoutVolumeLayer[]> {
    const layerRows = this.db
      .prepare('SELECT * FROM workout_plan_layers ORDER BY sort_order ASC, id ASC')
      .all() as Array<{
      id: string;
      plan_id: string;
      name: string;
      description: string;
      sort_order: number;
    }>;

    const itemRows = this.db
      .prepare('SELECT * FROM workout_layer_items ORDER BY sort_order ASC, id ASC')
      .all() as Array<{
      id: string;
      layer_id: string;
      session_id: string;
      action: string;
      session_exercise_id: string | null;
      exercise_id: string | null;
      sets_delta: number;
      rep_range: string;
      set_blocks_json: string | null;
      base_load_kg: number | null;
      rest_seconds: number;
      notes: string;
      insert_position: number | null;
      sort_order: number;
    }>;

    const itemsByLayer = new Map<string, WorkoutLayerItem[]>();
    for (const i of itemRows) {
      const list = itemsByLayer.get(i.layer_id) ?? [];
      list.push({
        id: i.id,
        sessionId: i.session_id,
        action: i.action as WorkoutLayerAction,
        sessionExerciseId: i.session_exercise_id,
        exerciseId: i.exercise_id,
        setsDelta: Number(i.sets_delta),
        repRange: i.rep_range,
        setBlocks:
          i.action === 'add_exercise'
            ? parseSetBlocksJson(i.set_blocks_json, Number(i.sets_delta), i.rep_range)
            : parseOptionalSetBlocksJson(i.set_blocks_json),
        baseLoadKg: i.base_load_kg === null ? null : Number(i.base_load_kg),
        restSeconds: Number(i.rest_seconds),
        notes: i.notes,
        insertPosition:
          i.insert_position === null || i.insert_position === undefined
            ? null
            : Number(i.insert_position),
        sortOrder: Number(i.sort_order),
        exercise: i.exercise_id ? exercisesMap.get(i.exercise_id) : undefined,
      });
      itemsByLayer.set(i.layer_id, list);
    }

    const byPlan = new Map<string, WorkoutVolumeLayer[]>();
    for (const l of layerRows) {
      const list = byPlan.get(l.plan_id) ?? [];
      list.push({
        id: l.id,
        planId: l.plan_id,
        name: l.name,
        description: l.description,
        sortOrder: Number(l.sort_order),
        items: itemsByLayer.get(l.id) ?? [],
      });
      byPlan.set(l.plan_id, list);
    }
    return byPlan;
  }

  /**
   * Insere ordenadamente os itens de uma camada dentro da transação corrente.
   */
  private insertLayerItems(layerId: string, items: WorkoutLayerItem[]): void {
    const insItem = this.db.prepare(
      `INSERT INTO workout_layer_items
       (id, layer_id, session_id, action, session_exercise_id, exercise_id, sets_delta, rep_range, set_blocks_json, base_load_kg, rest_seconds, notes, insert_position, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    items.forEach((item, idx) => {
      insItem.run(
        item.id,
        layerId,
        item.sessionId,
        item.action,
        item.sessionExerciseId,
        item.exerciseId,
        item.setsDelta,
        item.repRange,
        serializeLayerItemSetBlocks(item),
        item.baseLoadKg,
        item.restSeconds,
        item.notes,
        item.insertPosition ?? null,
        idx
      );
    });
  }
}
