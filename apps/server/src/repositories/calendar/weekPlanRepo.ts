import type { DayType, WeekPlan } from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import { withTransaction } from '../../db/index.js';
import type { CalendarSettingsRepository } from './calendarSettingsRepo.js';
import type { ReplaceCalendarStateInput } from './types.js';

/**
 * Repositório dedicado ao planejamento semanal (`week_plan`) e à substituição
 * transacional completa do estado do calendário (preservando vínculos de integração).
 */
export class WeekPlanRepository {
  constructor(
    private readonly db: Db,
    private readonly settingsRepo: CalendarSettingsRepository
  ) {}

  getWeekPlan(): WeekPlan {
    const rows = this.db.prepare('SELECT day_key, routine_id FROM week_plan').all() as Array<{
      day_key: string;
      routine_id: string;
    }>;
    const plan: WeekPlan = {};
    for (const r of rows) {
      plan[r.day_key] = r.routine_id;
    }
    return plan;
  }

  updateWeekPlan(patch: WeekPlan): WeekPlan {
    withTransaction(this.db, () => {
      const upsert = this.db.prepare(
        `INSERT INTO week_plan (day_key, routine_id)
         VALUES (?, ?)
         ON CONFLICT(day_key) DO UPDATE SET routine_id = excluded.routine_id`
      );
      for (const [dayKey, routineId] of Object.entries(patch)) {
        upsert.run(dayKey, routineId);
      }
      this.settingsRepo.touchUpdatedAt();
    });
    return this.getWeekPlan();
  }

  /**
   * Substitui o estado completo do calendário em uma única transação,
   * preservando vínculos de treino/dieta em `week_plan` e metadados (`day_type`,
   * `default_diet_template_id`) omitidos nas rotinas.
   */
  replaceFullState(input: ReplaceCalendarStateInput): string {
    let updatedAt = '';
    withTransaction(this.db, () => {
      // Preserva vínculos de integração por dia (treino e dieta sobrescrita)
      const prevWeekRows = this.db
        .prepare('SELECT day_key, workout_session_id, diet_template_id FROM week_plan')
        .all() as Array<{
        day_key: string;
        workout_session_id: string | null;
        diet_template_id: string | null;
      }>;
      const prevWeekMeta = new Map(prevWeekRows.map((r) => [r.day_key, r]));

      // Preserva metadados de rotina quando o payload completo os omite
      const prevRoutines = this.db
        .prepare('SELECT id, day_type, default_diet_template_id FROM routines')
        .all() as Array<{ id: string; day_type: string; default_diet_template_id: string | null }>;
      const prevRoutineMeta = new Map(prevRoutines.map((r) => [r.id, r]));

      this.db
        .prepare(
          `UPDATE settings
           SET start_hour = ?, end_hour = ?, wake_time = ?, sleep_time = ?, snap_minutes = ?, hour_height = ?
           WHERE id = 1`
        )
        .run(
          input.settings.startHour,
          input.settings.endHour,
          input.settings.wakeTime,
          input.settings.sleepTime,
          input.settings.snapMinutes,
          input.settings.hourHeight
        );

      this.db.prepare('DELETE FROM categories').run();
      const insCat = this.db.prepare(
        'INSERT INTO categories (id, name, color, sort_order) VALUES (?, ?, ?, ?)'
      );
      input.categories.forEach((c, idx) => insCat.run(c.id, c.name, c.color, idx));

      this.db.prepare('DELETE FROM week_plan').run();
      this.db.prepare('DELETE FROM routine_blocks').run();
      this.db.prepare('DELETE FROM routines').run();

      const insRt = this.db.prepare(
        `INSERT INTO routines
         (id, name, subtitle, color, visible, day_type, default_diet_template_id, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );
      const insBlk = this.db.prepare(
        `INSERT INTO routine_blocks
         (id, routine_id, title, start_time, end_time, category_id, notes, optional)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      );

      input.routines.forEach((rt, idx) => {
        const prev = prevRoutineMeta.get(rt.id);
        insRt.run(
          rt.id,
          rt.name,
          rt.subtitle,
          rt.color,
          rt.visible ? 1 : 0,
          rt.dayType ?? (prev?.day_type as DayType) ?? 'custom',
          rt.defaultDietTemplateId !== undefined
            ? rt.defaultDietTemplateId
            : (prev?.default_diet_template_id ?? null),
          idx
        );
        for (const b of rt.blocks) {
          insBlk.run(
            b.id,
            rt.id,
            b.title,
            b.start,
            b.end,
            b.categoryId,
            b.notes,
            b.optional ? 1 : 0
          );
        }
      });

      this.db.prepare('DELETE FROM task_bank').run();
      const insTask = this.db.prepare(
        `INSERT INTO task_bank (id, title, duration, category_id, notes, optional, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      );
      input.taskBank.forEach((t, idx) => {
        insTask.run(t.id, t.title, t.duration, t.categoryId, t.notes, t.optional ? 1 : 0, idx);
      });

      const validRoutineIds = new Set(input.routines.map((r) => r.id));
      const fallbackId = input.routines[0]?.id;
      const insWeek = this.db.prepare(
        `INSERT INTO week_plan (day_key, routine_id, workout_session_id, diet_template_id)
         VALUES (?, ?, ?, ?)`
      );
      for (const dayKey of ['seg', 'ter', 'qua', 'qui', 'sex', 'sab', 'dom']) {
        const requested = input.weekPlan[dayKey];
        const rtId = requested && validRoutineIds.has(requested) ? requested : fallbackId;
        if (!rtId) continue;
        const meta = prevWeekMeta.get(dayKey);
        insWeek.run(dayKey, rtId, meta?.workout_session_id ?? null, meta?.diet_template_id ?? null);
      }

      updatedAt = this.settingsRepo.touchUpdatedAt();
    });
    return updatedAt;
  }
}
