import type { Exercise, MuscleGroup, WorkoutPlan } from '@meu-espaco/shared';
import { describe, expect, it } from 'vitest';
import {
  buildEffectiveSessionsForPlan,
  computePlanVolumeFromSessions,
  previewSessionWithDraftItems,
  resolveLayerTargetExercise,
} from '../../lib/workoutLayers';

const MUSCLES: MuscleGroup[] = [
  { id: 'peito', name: 'Peito', region: 'upper', minSets: 6, maxSets: 14, sortOrder: 0 },
  { id: 'triceps', name: 'Tríceps', region: 'upper', minSets: 4, maxSets: 12, sortOrder: 1 },
  { id: 'deltoide_posterior', name: 'Deltóide Posterior', region: 'upper', minSets: 4, maxSets: 10, sortOrder: 2 },
];

const EX_BENCH: Exercise = {
  id: 'ex_bench',
  name: 'Supino Reto',
  primaryMuscleId: 'peito',
  secondaryMuscles: [{ muscleGroupId: 'triceps', factor: 0.5 }],
  equipment: 'Barra',
  baseLoadKg: null,
  defaultSets: 3,
  repRange: '6-10',
  notes: '',
  performed: true,
  isCustom: false,
};

const EX_FACE_PULL: Exercise = {
  id: 'ex_face_pull',
  name: 'Face Pull',
  primaryMuscleId: 'deltoide_posterior',
  secondaryMuscles: [],
  equipment: 'Cabo',
  baseLoadKg: null,
  defaultSets: 2,
  repRange: '12-15',
  notes: '',
  performed: true,
  isCustom: false,
};

const SAMPLE_PLAN: WorkoutPlan = {
  id: 'wp_1',
  name: 'Upper / Lower',
  subtitle: '',
  active: true,
  activeLayerId: null,
  folderId: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  weekSchedule: { seg: 'ws_u1', qui: 'ws_u1' },
  sessions: [
    {
      id: 'ws_u1',
      planId: 'wp_1',
      name: 'Upper A',
      subtitle: '',
      color: '#1a73e8',
      sortOrder: 0,
      exercises: [
        {
          id: 'wse_1',
          exerciseId: 'ex_bench',
          sets: 3,
          repRange: '6-10',
          setBlocks: [{ type: 'work_set', sets: 3, repRange: '6-10', volumeFactor: 1 }],
          baseLoadKg: 80,
          restSeconds: 120,
          notes: '',
          sortOrder: 0,
          exercise: EX_BENCH,
        },
      ],
    },
  ],
  layers: [
    {
      id: 'wpl_2',
      planId: 'wp_1',
      name: 'Camada 2',
      description: '',
      sortOrder: 1,
      items: [
        {
          id: 'wli_fp',
          sessionId: 'ws_u1',
          action: 'add_exercise',
          sessionExerciseId: null,
          exerciseId: 'ex_face_pull',
          setsDelta: 2,
          repRange: '12-15',
          setBlocks: [{ type: 'work_set', sets: 2, repRange: '12-15', volumeFactor: 1 }],
          baseLoadKg: null,
          restSeconds: 60,
          notes: '',
          insertPosition: 0,
          sortOrder: 0,
          exercise: EX_FACE_PULL,
        },
        {
          id: 'wli_bench',
          sessionId: 'ws_u1',
          action: 'add_sets',
          sessionExerciseId: 'wse_1',
          exerciseId: null,
          setsDelta: 1,
          repRange: '6-10',
          setBlocks: [],
          baseLoadKg: null,
          restSeconds: 120,
          notes: '',
          insertPosition: null,
          sortOrder: 1,
        },
      ],
    },
  ],
};

describe('Unit (web) — lib/workoutLayers', () => {
  it('builds effective sessions and computes live weekly volume for any previewed layer', () => {
    const baseSessions = buildEffectiveSessionsForPlan(SAMPLE_PLAN, null);
    expect(baseSessions[0].effectiveTotalSets).toBe(3);

    const layer2Sessions = buildEffectiveSessionsForPlan(SAMPLE_PLAN, 'wpl_2');
    expect(layer2Sessions[0].exercises).toHaveLength(2);
    expect(layer2Sessions[0].exercises[0].addedByLayerName).toBe('Camada 2');
    expect(layer2Sessions[0].exercises[1].setsDeltaFromBase).toBe(1);
    expect(layer2Sessions[0].effectiveTotalSets).toBe(6);

    const vol = computePlanVolumeFromSessions(SAMPLE_PLAN, layer2Sessions, MUSCLES);
    expect(vol.sessionsPerWeek).toBe(2);
    expect(vol.totalDirectSets).toBe(12);
    expect(vol.byMuscle.find((m) => m.muscleGroupId === 'peito')?.directSets).toBe(8);
    expect(vol.byMuscle.find((m) => m.muscleGroupId === 'triceps')?.secondarySets).toBe(4);
    expect(vol.byMuscle.find((m) => m.muscleGroupId === 'deltoide_posterior')?.directSets).toBe(4);
  });

  it('generates instant draft preview respecting insertPosition and sets deltas', () => {
    const prev = buildEffectiveSessionsForPlan(SAMPLE_PLAN, 'wpl_2')[0];
    const exMap = new Map<string, Exercise>([
      [EX_BENCH.id, EX_BENCH],
      [EX_FACE_PULL.id, EX_FACE_PULL],
    ]);

    const preview = previewSessionWithDraftItems(
      prev,
      [
        {
          sessionId: 'ws_u1',
          action: 'add_sets',
          sessionExerciseId: 'wli_fp',
          setsDelta: 1,
        },
      ],
      'Camada 3',
      exMap
    );

    expect(preview[0].name).toBe('Face Pull');
    expect(preview[0].sets).toBe(3);
    expect(preview[0].setsDeltaInCurrentLayer).toBe(1);
  });

  it('resolves add_sets target exercise by sessionExerciseId, falls back to exerciseId, and flags orphaned items', () => {
    const prev = buildEffectiveSessionsForPlan(SAMPLE_PLAN, null)[0];
    const exMap = new Map<string, Exercise>([
      [EX_BENCH.id, EX_BENCH],
      [EX_FACE_PULL.id, EX_FACE_PULL],
    ]);

    // Match direto por sessionExerciseId
    const direct = resolveLayerTargetExercise(
      prev,
      { sessionExerciseId: 'wse_1', exerciseId: null },
      exMap
    );
    expect(direct.isOrphaned).toBe(false);
    expect(direct.exerciseName).toBe('Supino Reto');

    // Fallback por exerciseId quando sessionExerciseId ficou antigo
    const fallback = resolveLayerTargetExercise(
      prev,
      { sessionExerciseId: 'wse_stale', exerciseId: 'ex_bench' },
      exMap
    );
    expect(fallback.isOrphaned).toBe(false);
    expect(fallback.exerciseName).toBe('Supino Reto');
    expect(fallback.targetExercise?.id).toBe('wse_1');

    // Órfão com exerciseId ainda no catálogo (exercício removido da sessão)
    const removed = resolveLayerTargetExercise(
      prev,
      { sessionExerciseId: 'wse_gone', exerciseId: 'ex_face_pull' },
      exMap
    );
    expect(removed.isOrphaned).toBe(true);
    expect(removed.exerciseName).toBe('Face Pull');

    // Órfão legado sem exerciseId
    const legacyOrphan = resolveLayerTargetExercise(
      prev,
      { sessionExerciseId: 'wse_gone', exerciseId: null },
      exMap
    );
    expect(legacyOrphan.isOrphaned).toBe(true);
    expect(legacyOrphan.exerciseName).toBeNull();
  });

  it('applies negative delta (-1) and custom setBlocks override (1x Work-set + 1x Rest-Pause) in effective sessions and draft preview', () => {
    const planWithCustomBlocks: WorkoutPlan = {
      ...SAMPLE_PLAN,
      sessions: [
        {
          ...SAMPLE_PLAN.sessions[0],
          exercises: [
            {
              ...SAMPLE_PLAN.sessions[0].exercises[0],
              sets: 2,
              setBlocks: [{ type: 'work_set', sets: 2, repRange: '6-10', volumeFactor: 1 }],
            },
          ],
        },
      ],
      layers: [
        {
          id: 'wpl_rp',
          planId: 'wp_1',
          name: 'Camada 2 — Rest-Pause',
          description: '',
          sortOrder: 1,
          items: [
            {
              id: 'wli_rp',
              sessionId: 'ws_u1',
              action: 'add_sets',
              sessionExerciseId: 'wse_1',
              exerciseId: 'ex_bench',
              setsDelta: 0,
              repRange: '1× Work-set + 1× Rest-Pause',
              setBlocks: [
                { type: 'work_set', sets: 1, repRange: '6-10', volumeFactor: 1 },
                { type: 'rest_pause', sets: 1, repRange: '8+3+3 (15s)', volumeFactor: 2 },
              ],
              baseLoadKg: null,
              restSeconds: 120,
              notes: '',
              insertPosition: null,
              sortOrder: 0,
            },
          ],
        },
      ],
    };

    const sessions = buildEffectiveSessionsForPlan(planWithCustomBlocks, 'wpl_rp');
    expect(sessions[0].exercises[0].sets).toBe(2);
    expect(sessions[0].exercises[0].effectiveSets).toBe(3);
    expect(sessions[0].exercises[0].setsDeltaFromBase).toBe(1);
    expect(sessions[0].exercises[0].setBlocks[1].type).toBe('rest_pause');

    // Prévia com delta negativo (-1 série)
    const baseSession = buildEffectiveSessionsForPlan(planWithCustomBlocks, null)[0];
    const exMap = new Map<string, Exercise>([[EX_BENCH.id, EX_BENCH]]);
    const previewMinus = previewSessionWithDraftItems(
      baseSession,
      [{ sessionId: 'ws_u1', action: 'add_sets', sessionExerciseId: 'wse_1', setsDelta: -1 }],
      'Camada Deload',
      exMap
    );
    expect(previewMinus[0].sets).toBe(1);
    expect(previewMinus[0].effectiveSets).toBe(1);
    expect(previewMinus[0].setsDeltaInCurrentLayer).toBe(-1);
  });
});
