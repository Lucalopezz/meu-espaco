import { z } from 'zod';
import { MuscleRegionSchema } from './exercises.js';
import type { WorkoutPlan } from './plans.js';

export const MuscleVolumeEntrySchema = z.object({
  muscleGroupId: z.string(),
  muscleName: z.string(),
  region: MuscleRegionSchema,
  directSets: z.number(),
  secondarySets: z.number(),
  totalSets: z.number(),
  minSets: z.number(),
  maxSets: z.number(),
  statusDirect: z.enum(['below', 'optimal', 'above']),
  statusTotal: z.enum(['below', 'optimal', 'above']),
});
export type MuscleVolumeEntry = z.infer<typeof MuscleVolumeEntrySchema>;

export const SessionVolumeSummarySchema = z.object({
  sessionId: z.string(),
  sessionName: z.string(),
  frequencyPerWeek: z.number(),
  totalSets: z.number(),
  byMuscle: z.array(
    z.object({
      muscleGroupId: z.string(),
      muscleName: z.string(),
      directSets: z.number(),
      secondarySets: z.number(),
      totalSets: z.number(),
    })
  ),
});
export type SessionVolumeSummary = z.infer<typeof SessionVolumeSummarySchema>;

export const PlanVolumeSummarySchema = z.object({
  planId: z.string(),
  planName: z.string(),
  sessionsPerWeek: z.number(),
  totalDirectSets: z.number(),
  byMuscle: z.array(MuscleVolumeEntrySchema),
  bySession: z.array(SessionVolumeSummarySchema),
});
export type PlanVolumeSummary = z.infer<typeof PlanVolumeSummarySchema>;

export type WorkoutPlanWithVolume = WorkoutPlan & {
  volume: PlanVolumeSummary;
  baseVolume: PlanVolumeSummary;
  activeLayerName: string | null;
};
