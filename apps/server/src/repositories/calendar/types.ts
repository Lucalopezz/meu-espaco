import type {
  CalendarSettings,
  Category,
  Routine,
  TaskBankItem,
  WeekPlan,
} from '@meu-espaco/shared';

export interface ReplaceCalendarStateInput {
  settings: CalendarSettings;
  categories: Category[];
  routines: Routine[];
  taskBank: TaskBankItem[];
  weekPlan: WeekPlan;
}

export type SettingsDbRow = {
  start_hour: number;
  end_hour: number;
  wake_time: string;
  sleep_time: string;
  snap_minutes: number;
  hour_height: number;
};

export type RoutineDbRow = {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  visible: number;
  day_type: string;
  default_diet_template_id: string | null;
};

export type RoutineBlockDbRow = {
  id: string;
  routine_id: string;
  title: string;
  start_time: string;
  end_time: string;
  category_id: string;
  notes: string;
  optional: number;
};

export type TaskBankDbRow = {
  id: string;
  title: string;
  duration: number;
  category_id: string;
  notes: string;
  optional: number;
};
