import type { WorkoutLayerItem, WorkoutSessionExercise } from '@meu-espaco/shared';

export interface CreateWorkoutFolderRepoInput {
  id: string;
  name: string;
}

export interface CreateWorkoutPlanRepoInput {
  id: string;
  name: string;
  subtitle: string;
  active: boolean;
  activeLayerId?: string | null;
  folderId?: string | null;
  weekSchedule: Record<string, string | null>;
}

export interface CreateWorkoutSessionRepoInput {
  id: string;
  name: string;
  subtitle: string;
  color: string;
  exercises: WorkoutSessionExercise[];
}

export interface UpdateWorkoutSessionRepoInput {
  name?: string;
  subtitle?: string;
  color?: string;
  sortOrder?: number;
  exercises?: WorkoutSessionExercise[];
}

export interface CreateWorkoutLayerRepoInput {
  id: string;
  name: string;
  description: string;
  items: WorkoutLayerItem[];
}

export interface UpdateWorkoutLayerRepoInput {
  name?: string;
  description?: string;
  sortOrder?: number;
  items?: WorkoutLayerItem[];
}
