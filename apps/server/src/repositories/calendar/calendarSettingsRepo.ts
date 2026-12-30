import type { CalendarSettings, Category, UpdateSettingsInput } from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import type { SettingsDbRow } from './types.js';

/**
 * Repositório responsável pelos metadados de sincronização (`app_meta`),
 * configurações globais de visualização (`settings`) e categorias (`categories`).
 */
export class CalendarSettingsRepository {
  constructor(private readonly db: Db) {}

  getUpdatedAt(): string {
    const row = this.db
      .prepare("SELECT value FROM app_meta WHERE key = 'calendar_updated_at'")
      .get() as { value: string } | undefined;
    return row?.value ?? new Date().toISOString();
  }

  /**
   * Atualiza o timestamp global de modificação do calendário em `app_meta`,
   * utilizado para sincronização otimista e eventos SSE.
   */
  touchUpdatedAt(): string {
    const now = new Date().toISOString();
    this.db
      .prepare("INSERT OR REPLACE INTO app_meta (key, value) VALUES ('calendar_updated_at', ?)")
      .run(now);
    return now;
  }

  getSettings(): CalendarSettings {
    const row = this.db.prepare('SELECT * FROM settings WHERE id = 1').get() as SettingsDbRow;
    return {
      startHour: row.start_hour,
      endHour: row.end_hour,
      wakeTime: row.wake_time,
      sleepTime: row.sleep_time,
      snapMinutes: row.snap_minutes,
      hourHeight: row.hour_height,
    };
  }

  updateSettings(patch: UpdateSettingsInput): CalendarSettings {
    const current = this.getSettings();
    const merged: CalendarSettings = { ...current, ...patch };
    this.db
      .prepare(
        `UPDATE settings
         SET start_hour = ?, end_hour = ?, wake_time = ?, sleep_time = ?, snap_minutes = ?, hour_height = ?
         WHERE id = 1`
      )
      .run(
        merged.startHour,
        merged.endHour,
        merged.wakeTime,
        merged.sleepTime,
        merged.snapMinutes,
        merged.hourHeight
      );
    this.touchUpdatedAt();
    return merged;
  }

  listCategories(): Category[] {
    return this.db
      .prepare('SELECT id, name, color FROM categories ORDER BY sort_order ASC, name ASC')
      .all() as Category[];
  }

  createCategory(cat: Category): Category {
    const maxRow = this.db
      .prepare('SELECT COALESCE(MAX(sort_order), -1) as m FROM categories')
      .get() as { m: number };
    this.db
      .prepare('INSERT INTO categories (id, name, color, sort_order) VALUES (?, ?, ?, ?)')
      .run(cat.id, cat.name, cat.color, Number(maxRow.m) + 1);
    this.touchUpdatedAt();
    return cat;
  }
}
