import type {
  CalendarSettings,
  Category,
  Routine,
  RoutineBlock,
  TaskBankItem,
  UpdateSettingsInput,
  WeekPlan,
} from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import { CalendarSettingsRepository } from './calendarSettingsRepo.js';
import { RoutinesRepository } from './routinesRepo.js';
import { TaskBankRepository } from './taskBankRepo.js';
import type { ReplaceCalendarStateInput } from './types.js';
import { WeekPlanRepository } from './weekPlanRepo.js';

export * from './types.js';
export { CalendarSettingsRepository } from './calendarSettingsRepo.js';
export { RoutinesRepository } from './routinesRepo.js';
export { TaskBankRepository } from './taskBankRepo.js';
export { WeekPlanRepository } from './weekPlanRepo.js';

/**
 * Fachada de persistência do módulo Calendário & Rotinas que compõe os
 * sub-repositórios especializados (`settings`, `routines`, `tasks` e `weekPlan`).
 */
export class CalendarRepository {
  readonly settings: CalendarSettingsRepository;
  readonly routines: RoutinesRepository;
  readonly tasks: TaskBankRepository;
  readonly weekPlan: WeekPlanRepository;

  constructor(db: Db) {
    this.settings = new CalendarSettingsRepository(db);
    this.routines = new RoutinesRepository(db, this.settings);
    this.tasks = new TaskBankRepository(db, this.settings);
    this.weekPlan = new WeekPlanRepository(db, this.settings);
  }

  getUpdatedAt(): string {
    return this.settings.getUpdatedAt();
  }

  touchUpdatedAt(): string {
    return this.settings.touchUpdatedAt();
  }

  getSettings(): CalendarSettings {
    return this.settings.getSettings();
  }

  updateSettings(patch: UpdateSettingsInput): CalendarSettings {
    return this.settings.updateSettings(patch);
  }

  listCategories(): Category[] {
    return this.settings.listCategories();
  }

  createCategory(cat: Category): Category {
    return this.settings.createCategory(cat);
  }

  listRoutines(): Routine[] {
    return this.routines.listRoutines();
  }

  getRoutineById(id: string): Routine | null {
    return this.routines.getRoutineById(id);
  }

  createRoutine(routine: Routine, afterRoutineId?: string): Routine {
    return this.routines.createRoutine(routine, afterRoutineId);
  }

  updateRoutine(routine: Routine, replaceBlocks: boolean): Routine {
    return this.routines.updateRoutine(routine, replaceBlocks);
  }

  deleteRoutine(id: string, fallbackId: string): void {
    this.routines.deleteRoutine(id, fallbackId);
  }

  addBlock(routineId: string, block: RoutineBlock): RoutineBlock {
    return this.routines.addBlock(routineId, block);
  }

  updateBlock(routineId: string, block: RoutineBlock, targetRoutineId?: string): RoutineBlock {
    return this.routines.updateBlock(routineId, block, targetRoutineId);
  }

  deleteBlock(routineId: string, blockId: string): boolean {
    return this.routines.deleteBlock(routineId, blockId);
  }

  listTasks(): TaskBankItem[] {
    return this.tasks.listTasks();
  }

  createTask(task: TaskBankItem): TaskBankItem {
    return this.tasks.createTask(task);
  }

  deleteTask(id: string): TaskBankItem | null {
    return this.tasks.deleteTask(id);
  }

  getWeekPlan(): WeekPlan {
    return this.weekPlan.getWeekPlan();
  }

  updateWeekPlan(patch: WeekPlan): WeekPlan {
    return this.weekPlan.updateWeekPlan(patch);
  }

  replaceFullState(input: ReplaceCalendarStateInput): string {
    return this.weekPlan.replaceFullState(input);
  }
}
