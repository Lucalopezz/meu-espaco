import type { DayType, Routine, RoutineBlock } from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import { withTransaction } from '../../db/index.js';
import type { CalendarSettingsRepository } from './calendarSettingsRepo.js';
import type { RoutineBlockDbRow, RoutineDbRow } from './types.js';

/**
 * Converte uma linha da tabela `routine_blocks` para o DTO `RoutineBlock`.
 */
function mapRoutineBlockRow(b: RoutineBlockDbRow): RoutineBlock {
  return {
    id: b.id,
    title: b.title,
    start: b.start_time,
    end: b.end_time,
    categoryId: b.category_id,
    notes: b.notes,
    optional: Boolean(b.optional),
  };
}

/**
 * Repositório dedicado às rotinas (`routines`) e aos seus blocos de horário (`routine_blocks`).
 */
export class RoutinesRepository {
  constructor(
    private readonly db: Db,
    private readonly settingsRepo: CalendarSettingsRepository
  ) {}

  listRoutines(): Routine[] {
    const routineRows = this.db
      .prepare('SELECT * FROM routines ORDER BY sort_order ASC, id ASC')
      .all() as RoutineDbRow[];

    const blockRows = this.db
      .prepare('SELECT * FROM routine_blocks ORDER BY start_time ASC, id ASC')
      .all() as RoutineBlockDbRow[];

    const blocksByRoutine = new Map<string, RoutineBlock[]>();
    for (const b of blockRows) {
      const list = blocksByRoutine.get(b.routine_id) ?? [];
      list.push(mapRoutineBlockRow(b));
      blocksByRoutine.set(b.routine_id, list);
    }

    return routineRows.map((r) => ({
      id: r.id,
      name: r.name,
      subtitle: r.subtitle,
      color: r.color,
      visible: Boolean(r.visible),
      dayType: (r.day_type as DayType) || 'custom',
      defaultDietTemplateId: r.default_diet_template_id ?? null,
      blocks: blocksByRoutine.get(r.id) ?? [],
    }));
  }

  getRoutineById(id: string): Routine | null {
    const r = this.db.prepare('SELECT * FROM routines WHERE id = ?').get(id) as
      | RoutineDbRow
      | undefined;
    if (!r) return null;

    const blockRows = this.db
      .prepare('SELECT * FROM routine_blocks WHERE routine_id = ? ORDER BY start_time ASC, id ASC')
      .all(id) as RoutineBlockDbRow[];

    return {
      id: r.id,
      name: r.name,
      subtitle: r.subtitle,
      color: r.color,
      visible: Boolean(r.visible),
      dayType: (r.day_type as DayType) || 'custom',
      defaultDietTemplateId: r.default_diet_template_id ?? null,
      blocks: blockRows.map(mapRoutineBlockRow),
    };
  }

  /**
   * Insere uma rotina e seus blocos em transação, ajustando `sort_order`
   * quando `afterRoutineId` é informado para inserção relativa (ex.: duplicação).
   */
  createRoutine(routine: Routine, afterRoutineId?: string): Routine {
    withTransaction(this.db, () => {
      let sortOrder = 0;
      if (afterRoutineId) {
        const ref = this.db
          .prepare('SELECT sort_order FROM routines WHERE id = ?')
          .get(afterRoutineId) as { sort_order: number } | undefined;
        if (ref) {
          sortOrder = Number(ref.sort_order) + 1;
          this.db
            .prepare('UPDATE routines SET sort_order = sort_order + 1 WHERE sort_order >= ?')
            .run(sortOrder);
        }
      } else {
        const maxRow = this.db
          .prepare('SELECT COALESCE(MAX(sort_order), -1) as m FROM routines')
          .get() as { m: number };
        sortOrder = Number(maxRow.m) + 1;
      }

      this.db
        .prepare(
          `INSERT INTO routines
           (id, name, subtitle, color, visible, day_type, default_diet_template_id, sort_order)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          routine.id,
          routine.name,
          routine.subtitle,
          routine.color,
          routine.visible ? 1 : 0,
          routine.dayType,
          routine.defaultDietTemplateId,
          sortOrder
        );

      const insBlk = this.db.prepare(
        `INSERT INTO routine_blocks
         (id, routine_id, title, start_time, end_time, category_id, notes, optional)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );
      for (const b of routine.blocks) {
        insBlk.run(
          b.id,
          routine.id,
          b.title,
          b.start,
          b.end,
          b.categoryId,
          b.notes,
          b.optional ? 1 : 0
        );
      }
      this.settingsRepo.touchUpdatedAt();
    });
    return routine;
  }

  updateRoutine(routine: Routine, replaceBlocks: boolean): Routine {
    withTransaction(this.db, () => {
      this.db
        .prepare(
          `UPDATE routines
           SET name = ?, subtitle = ?, color = ?, visible = ?, day_type = ?, default_diet_template_id = ?
           WHERE id = ?`
        )
        .run(
          routine.name,
          routine.subtitle,
          routine.color,
          routine.visible ? 1 : 0,
          routine.dayType,
          routine.defaultDietTemplateId,
          routine.id
        );

      if (replaceBlocks) {
        this.db.prepare('DELETE FROM routine_blocks WHERE routine_id = ?').run(routine.id);
        const insBlk = this.db.prepare(
          `INSERT INTO routine_blocks
           (id, routine_id, title, start_time, end_time, category_id, notes, optional)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        );
        for (const b of routine.blocks) {
          insBlk.run(
            b.id,
            routine.id,
            b.title,
            b.start,
            b.end,
            b.categoryId,
            b.notes,
            b.optional ? 1 : 0
          );
        }
      }
      this.settingsRepo.touchUpdatedAt();
    });
    return routine;
  }

  /**
   * Exclui uma rotina remapeando qualquer dia do `week_plan` que apontava para ela
   * para a rotina de fallback (`fallbackId`).
   */
  deleteRoutine(id: string, fallbackId: string): void {
    withTransaction(this.db, () => {
      this.db
        .prepare('UPDATE week_plan SET routine_id = ? WHERE routine_id = ?')
        .run(fallbackId, id);
      this.db.prepare('DELETE FROM routines WHERE id = ?').run(id);
      this.settingsRepo.touchUpdatedAt();
    });
  }

  addBlock(routineId: string, block: RoutineBlock): RoutineBlock {
    this.db
      .prepare(
        `INSERT INTO routine_blocks
         (id, routine_id, title, start_time, end_time, category_id, notes, optional)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        block.id,
        routineId,
        block.title,
        block.start,
        block.end,
        block.categoryId,
        block.notes,
        block.optional ? 1 : 0
      );
    this.settingsRepo.touchUpdatedAt();
    return block;
  }

  updateBlock(routineId: string, block: RoutineBlock, targetRoutineId?: string): RoutineBlock {
    const dstId = targetRoutineId || routineId;
    this.db
      .prepare(
        `UPDATE routine_blocks
         SET routine_id = ?, title = ?, start_time = ?, end_time = ?, category_id = ?, notes = ?, optional = ?
         WHERE id = ? AND routine_id = ?`
      )
      .run(
        dstId,
        block.title,
        block.start,
        block.end,
        block.categoryId,
        block.notes,
        block.optional ? 1 : 0,
        block.id,
        routineId
      );
    this.settingsRepo.touchUpdatedAt();
    return block;
  }

  deleteBlock(routineId: string, blockId: string): boolean {
    const info = this.db
      .prepare('DELETE FROM routine_blocks WHERE id = ? AND routine_id = ?')
      .run(blockId, routineId);
    if (Number(info.changes) > 0) {
      this.settingsRepo.touchUpdatedAt();
      return true;
    }
    return false;
  }
}
