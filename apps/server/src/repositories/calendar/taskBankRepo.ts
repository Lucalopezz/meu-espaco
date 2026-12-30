import type { TaskBankItem } from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import type { CalendarSettingsRepository } from './calendarSettingsRepo.js';
import type { TaskBankDbRow } from './types.js';

/**
 * Converte uma linha da tabela `task_bank` para `TaskBankItem`.
 */
function mapTaskRow(t: TaskBankDbRow): TaskBankItem {
  return {
    id: t.id,
    title: t.title,
    duration: t.duration,
    categoryId: t.category_id,
    notes: t.notes,
    optional: Boolean(t.optional),
  };
}

/**
 * Repositório dedicado ao banco de tarefas arrastáveis (`task_bank`).
 */
export class TaskBankRepository {
  constructor(
    private readonly db: Db,
    private readonly settingsRepo: CalendarSettingsRepository
  ) {}

  listTasks(): TaskBankItem[] {
    const rows = this.db
      .prepare('SELECT * FROM task_bank ORDER BY sort_order ASC, id ASC')
      .all() as TaskBankDbRow[];
    return rows.map(mapTaskRow);
  }

  createTask(task: TaskBankItem): TaskBankItem {
    const maxRow = this.db
      .prepare('SELECT COALESCE(MAX(sort_order), -1) as m FROM task_bank')
      .get() as { m: number };
    this.db
      .prepare(
        `INSERT INTO task_bank (id, title, duration, category_id, notes, optional, sort_order)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        task.id,
        task.title,
        task.duration,
        task.categoryId,
        task.notes,
        task.optional ? 1 : 0,
        Number(maxRow.m) + 1
      );
    this.settingsRepo.touchUpdatedAt();
    return task;
  }

  deleteTask(id: string): TaskBankItem | null {
    const row = this.db.prepare('SELECT * FROM task_bank WHERE id = ?').get(id) as
      | TaskBankDbRow
      | undefined;
    if (!row) return null;
    this.db.prepare('DELETE FROM task_bank WHERE id = ?').run(id);
    this.settingsRepo.touchUpdatedAt();
    return mapTaskRow(row);
  }
}
