import type {
  Exercise,
  ExerciseSearchFilters,
  MuscleGroup,
  SessionWithPlanName,
  UpdateMuscleTargetsInput,
  UpdateWorkoutFolderInput,
  UpdateWorkoutPlanInput,
  WorkoutFolder,
  WorkoutPlan,
  WorkoutSession,
  WorkoutVolumeLayer,
} from '@meu-espaco/shared';
import type { Db } from '../../db/index.js';
import { ExercisesRepository } from './exercisesRepo.js';
import type {
  CreateWorkoutFolderRepoInput,
  CreateWorkoutLayerRepoInput,
  CreateWorkoutPlanRepoInput,
  CreateWorkoutSessionRepoInput,
  UpdateWorkoutLayerRepoInput,
  UpdateWorkoutSessionRepoInput,
} from './types.js';
import { WorkoutFoldersRepository } from './workoutFoldersRepo.js';
import { WorkoutLayersRepository } from './workoutLayersRepo.js';
import { WorkoutPlansRepository } from './workoutPlansRepo.js';
import { WorkoutSessionsRepository } from './workoutSessionsRepo.js';

export * from './types.js';
export { ExercisesRepository } from './exercisesRepo.js';
export { WorkoutFoldersRepository } from './workoutFoldersRepo.js';
export { WorkoutLayersRepository } from './workoutLayersRepo.js';
export { WorkoutPlansRepository } from './workoutPlansRepo.js';
export { WorkoutSessionsRepository } from './workoutSessionsRepo.js';

/**
 * Fachada de persistência do módulo Treinos que compõe os sub-repositórios
 * especializados (`exercises`, `folders`, `sessions`, `layers` e `plans`).
 */
export class WorkoutsRepository {
  readonly exercises: ExercisesRepository;
  readonly folders: WorkoutFoldersRepository;
  readonly sessions: WorkoutSessionsRepository;
  readonly layers: WorkoutLayersRepository;
  readonly plans: WorkoutPlansRepository;

  constructor(db: Db) {
    this.exercises = new ExercisesRepository(db);
    this.folders = new WorkoutFoldersRepository(db);
    this.sessions = new WorkoutSessionsRepository(db, this.exercises);
    this.layers = new WorkoutLayersRepository(db, this.exercises);
    this.plans = new WorkoutPlansRepository(db, this.exercises, this.sessions, this.layers);
  }

  listMuscleGroups(): MuscleGroup[] {
    return this.exercises.listMuscleGroups();
  }

  updateMuscleTargets(items: UpdateMuscleTargetsInput): MuscleGroup[] {
    return this.exercises.updateMuscleTargets(items);
  }

  listExercises(filters?: ExerciseSearchFilters): Exercise[] {
    return this.exercises.listExercises(filters);
  }

  getExerciseById(id: string): Exercise | null {
    return this.exercises.getExerciseById(id);
  }

  createExercise(ex: Exercise): Exercise {
    return this.exercises.createExercise(ex);
  }

  updateExercise(ex: Exercise): Exercise {
    return this.exercises.updateExercise(ex);
  }

  deleteExercise(id: string): boolean {
    return this.exercises.deleteExercise(id);
  }

  listFolders(): WorkoutFolder[] {
    return this.folders.listFolders();
  }

  getFolderById(id: string): WorkoutFolder | null {
    return this.folders.getFolderById(id);
  }

  createFolder(input: CreateWorkoutFolderRepoInput): WorkoutFolder {
    return this.folders.createFolder(input);
  }

  updateFolder(id: string, patch: UpdateWorkoutFolderInput): WorkoutFolder | null {
    return this.folders.updateFolder(id, patch);
  }

  deleteFolder(id: string): boolean {
    return this.folders.deleteFolder(id);
  }

  listPlans(): WorkoutPlan[] {
    return this.plans.listPlans();
  }

  getPlanById(id: string): WorkoutPlan | null {
    return this.plans.getPlanById(id);
  }

  createPlan(input: CreateWorkoutPlanRepoInput): WorkoutPlan {
    return this.plans.createPlan(input);
  }

  updatePlan(id: string, patch: UpdateWorkoutPlanInput): WorkoutPlan | null {
    return this.plans.updatePlan(id, patch);
  }

  deletePlan(id: string): boolean {
    return this.plans.deletePlan(id);
  }

  getSessionById(sessionId: string): SessionWithPlanName | null {
    return this.sessions.getSessionById(sessionId);
  }

  createSession(planId: string, session: CreateWorkoutSessionRepoInput): WorkoutSession {
    return this.sessions.createSession(planId, session);
  }

  updateSession(
    sessionId: string,
    patch: UpdateWorkoutSessionRepoInput
  ): WorkoutSession | null {
    return this.sessions.updateSession(sessionId, patch);
  }

  deleteSession(sessionId: string): boolean {
    return this.sessions.deleteSession(sessionId);
  }

  getLayerById(layerId: string): WorkoutVolumeLayer | null {
    return this.layers.getLayerById(layerId);
  }

  createLayer(planId: string, layer: CreateWorkoutLayerRepoInput): WorkoutVolumeLayer {
    return this.layers.createLayer(planId, layer);
  }

  updateLayer(layerId: string, patch: UpdateWorkoutLayerRepoInput): WorkoutVolumeLayer | null {
    return this.layers.updateLayer(layerId, patch);
  }

  deleteLayer(layerId: string): boolean {
    return this.layers.deleteLayer(layerId);
  }
}
