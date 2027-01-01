import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  normalizeSearchText,
  searchExercises,
  tokenizeSearchText,
  type Exercise,
} from '../index.js';

function makeExercise(overrides: Partial<Exercise> & { id: string; name: string }): Exercise {
  return {
    primaryMuscleId: 'upper_back',
    secondaryMuscles: [],
    equipment: 'Máquina',
    baseLoadKg: null,
    defaultSets: 2,
    repRange: '8-12',
    notes: '',
    performed: true,
    isCustom: false,
    ...overrides,
  };
}

const MUSCLE_NAMES = new Map<string, string>([
  ['peito', 'Peito'],
  ['dorsais', 'Dorsais (Lats)'],
  ['upper_back', 'Upper Back / Trapézio'],
  ['triceps', 'Tríceps'],
  ['quadriceps', 'Quadríceps'],
  ['deltoide_lateral', 'Deltóide Lateral'],
]);

const SAMPLE_EXERCISES: Exercise[] = [
  makeExercise({
    id: 'ex_remada_barra_t_apoio',
    name: 'Remada com apoio na barra T',
    primaryMuscleId: 'upper_back',
    equipment: 'Máquina / Barra T',
  }),
  makeExercise({
    id: 'ex_remada_barra_t',
    name: 'Remada na Barra T',
    primaryMuscleId: 'upper_back',
    equipment: 'Barra T',
  }),
  makeExercise({
    id: 'ex_remada_serrote',
    name: 'Remada Serrote (Halter)',
    primaryMuscleId: 'upper_back',
    equipment: 'Halter',
  }),
  makeExercise({
    id: 'ex_remada_triangulo',
    name: 'Remada Triângulo na Polia',
    primaryMuscleId: 'dorsais',
    equipment: 'Polia / Cabo',
  }),
  makeExercise({
    id: 'ex_triceps_frances_polia',
    name: 'Tríceps Francês (Polia)',
    primaryMuscleId: 'triceps',
    equipment: 'Polia / Cabo',
  }),
  makeExercise({
    id: 'ex_supino_inclinado_halter',
    name: 'Supino Inclinado (Halter)',
    primaryMuscleId: 'peito',
    equipment: 'Halter',
    notes: 'Ênfase em peitoral superior',
  }),
  makeExercise({
    id: 'ex_supino_reto_smith',
    name: 'Supino Reto (Smith)',
    primaryMuscleId: 'peito',
    equipment: 'Smith',
  }),
  makeExercise({
    id: 'ex_leg_press_45',
    name: 'Leg Press 45º',
    primaryMuscleId: 'quadriceps',
    equipment: 'Máquina',
  }),
  makeExercise({
    id: 'ex_elev_lateral_cabo',
    name: 'Elevação Lateral (Cabo)',
    primaryMuscleId: 'deltoide_lateral',
    equipment: 'Cabo',
  }),
];

describe('@meu-espaco/shared — Busca flexível de exercícios (tokens + similaridade)', () => {
  it('normaliza acentos, maiúsculas e pontuação corretamente', () => {
    assert.equal(normalizeSearchText('Tríceps Francês (Polia)'), 'triceps frances polia');
    assert.equal(normalizeSearchText('Leg Press 45º'), 'leg press 45');
    assert.deepEqual(tokenizeSearchText('remada barra-T'), ['remada', 'barra', 't']);
  });

  it('encontra "Remada com apoio na barra T" e "Remada na Barra T" ao buscar "remada T"', () => {
    const results = searchExercises(SAMPLE_EXERCISES, {
      query: 'remada T',
      muscleNamesById: MUSCLE_NAMES,
    });

    const ids = results.map((e) => e.id);
    assert.ok(ids.includes('ex_remada_barra_t_apoio'));
    assert.ok(ids.includes('ex_remada_barra_t'));
    // As duas remadas com barra T devem ocupar o topo, acima de qualquer outra remada
    assert.ok(
      ['ex_remada_barra_t', 'ex_remada_barra_t_apoio'].includes(ids[0]),
      `Esperava remada barra T no topo, veio: ${ids.join(', ')}`
    );
    assert.ok(
      ['ex_remada_barra_t', 'ex_remada_barra_t_apoio'].includes(ids[1]),
      `Esperava a segunda remada barra T em 2º, veio: ${ids.join(', ')}`
    );
    // Remada Serrote não tem token "t" e não deve poluir o resultado
    assert.equal(ids.includes('ex_remada_serrote'), false);
  });

  it('encontra exercícios sem acento e com palavras fora de ordem', () => {
    const accentFree = searchExercises(SAMPLE_EXERCISES, {
      query: 'triceps frances',
      muscleNamesById: MUSCLE_NAMES,
    });
    assert.equal(accentFree[0]?.id, 'ex_triceps_frances_polia');

    const inverted = searchExercises(SAMPLE_EXERCISES, {
      query: 'halter inclinado supino',
      muscleNamesById: MUSCLE_NAMES,
    });
    assert.equal(inverted[0]?.id, 'ex_supino_inclinado_halter');

    const punctuation = searchExercises(SAMPLE_EXERCISES, {
      query: 'leg 45',
      muscleNamesById: MUSCLE_NAMES,
    });
    assert.equal(punctuation[0]?.id, 'ex_leg_press_45');
  });

  it('tolera erros leves de digitação e abreviações mantendo ordenação por relevância', () => {
    const typo1 = searchExercises(SAMPLE_EXERCISES, {
      query: 'triceps franses',
      muscleNamesById: MUSCLE_NAMES,
    });
    assert.equal(typo1[0]?.id, 'ex_triceps_frances_polia');

    const typo2 = searchExercises(SAMPLE_EXERCISES, {
      query: 'supnio reto',
      muscleNamesById: MUSCLE_NAMES,
    });
    assert.equal(typo2[0]?.id, 'ex_supino_reto_smith');

    const typo3 = searchExercises(SAMPLE_EXERCISES, {
      query: 'elevcao lateral',
      muscleNamesById: MUSCLE_NAMES,
    });
    assert.equal(typo3[0]?.id, 'ex_elev_lateral_cabo');
  });

  it('busca por equipamento, notas e grupamento muscular respeitando muscleId e limit', () => {
    const byNotes = searchExercises(SAMPLE_EXERCISES, {
      query: 'peitoral superior',
      muscleNamesById: MUSCLE_NAMES,
    });
    assert.equal(byNotes[0]?.id, 'ex_supino_inclinado_halter');

    const byMuscle = searchExercises(SAMPLE_EXERCISES, {
      query: 'dorsais',
      muscleNamesById: MUSCLE_NAMES,
    });
    assert.equal(byMuscle[0]?.id, 'ex_remada_triangulo');

    const limited = searchExercises(SAMPLE_EXERCISES, {
      query: 'remada',
      muscleNamesById: MUSCLE_NAMES,
      limit: 2,
    });
    assert.equal(limited.length, 2);
  });
});
