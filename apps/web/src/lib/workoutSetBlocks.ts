import {
  WORKOUT_SET_TYPE_META,
  type Exercise,
  type WorkoutSetBlock,
  type WorkoutSetType,
} from '@meu-espaco/shared';

/**
 * Formata o resumo textual de `repRange` a partir dos blocos de série de um exercício.
 */
export function formatSetBlocksRepRange(blocks: WorkoutSetBlock[]): string {
  if (blocks.length === 0) return '8-12';
  if (blocks.length === 1) return blocks[0].repRange;
  return blocks
    .map((b) => `${b.sets}× ${WORKOUT_SET_TYPE_META[b.type].shortLabel}`)
    .join(' + ');
}

/**
 * Garante que a lista de blocos nunca fique vazia, fornecendo um bloco padrão `work_set`.
 */
export function ensureNonEmptySetBlocks(blocks: WorkoutSetBlock[]): WorkoutSetBlock[] {
  return blocks.length > 0
    ? blocks
    : [{ type: 'work_set', sets: 1, repRange: '8-12', volumeFactor: 1 }];
}

/**
 * Aplica um delta positivo ou negativo de séries (`setsDelta`) sobre os blocos de um
 * exercício, priorizando `work_set` e removendo blocos zerados quando houver outros,
 * preservando ao menos 1 série no exercício.
 */
export function applyDeltaToSetBlocks(
  rawBlocks: WorkoutSetBlock[],
  delta: number
): WorkoutSetBlock[] {
  const blocks = rawBlocks.map((b) => ({ ...b }));
  if (blocks.length === 0) {
    return [{ type: 'work_set', sets: Math.max(1, 1 + delta), repRange: '8-12', volumeFactor: 1 }];
  }
  if (delta === 0) return blocks;

  if (delta > 0) {
    const workIdx = blocks.findIndex((b) => b.type === 'work_set');
    const targetIdx = workIdx >= 0 ? workIdx : 0;
    blocks[targetIdx].sets = Math.min(30, blocks[targetIdx].sets + delta);
    return blocks;
  }

  const totalRaw = blocks.reduce((acc, b) => acc + b.sets, 0);
  let remainingToRemove = Math.min(Math.abs(delta), Math.max(0, totalRaw - 1));

  const orderedIndices = [
    ...blocks.map((b, i) => ({ b, i })).filter(({ b }) => b.type === 'work_set').map(({ i }) => i),
    ...blocks.map((b, i) => ({ b, i })).filter(({ b }) => b.type !== 'work_set').map(({ i }) => i),
  ];

  for (const idx of orderedIndices) {
    if (remainingToRemove <= 0) break;
    const take = Math.min(blocks[idx].sets, remainingToRemove);
    blocks[idx].sets -= take;
    remainingToRemove -= take;
  }

  const nonEmpty = blocks.filter((b) => b.sets > 0);
  return nonEmpty.length > 0 ? nonEmpty : [{ ...blocks[0], sets: 1 }];
}

/**
 * Altera o tipo de série de um bloco específico, atualizando a equivalência padrão
 * e sugerindo a faixa de repetições típica quando a faixa atual ainda for genérica.
 */
export function changeSetBlockType(
  blocks: WorkoutSetBlock[],
  blockIdx: number,
  nextType: WorkoutSetType
): WorkoutSetBlock[] {
  return blocks.map((block, bIdx) => {
    if (bIdx !== blockIdx) return block;
    const prevMeta = WORKOUT_SET_TYPE_META[block.type];
    const nextMeta = WORKOUT_SET_TYPE_META[nextType];
    const shouldSuggestRep =
      !block.repRange.trim() ||
      block.repRange === prevMeta.defaultRepRange ||
      block.repRange === '8-12' ||
      block.repRange === '6-10';
    return {
      ...block,
      type: nextType,
      volumeFactor: nextMeta.defaultVolumeFactor,
      repRange: shouldSuggestRep ? nextMeta.defaultRepRange : block.repRange,
    };
  });
}

/**
 * Atualiza parcialmente os campos de um bloco de série específico (quantidade, reps ou fator).
 */
export function updateSetBlockAt(
  blocks: WorkoutSetBlock[],
  blockIdx: number,
  patch: Partial<WorkoutSetBlock>
): WorkoutSetBlock[] {
  return blocks.map((block, bIdx) => (bIdx === blockIdx ? { ...block, ...patch } : block));
}

/**
 * Acrescenta um novo bloco sugerido (`back_off` após `top_set`, ou `defaultType` nos demais casos).
 */
export function appendSuggestedSetBlock(
  blocks: WorkoutSetBlock[],
  defaultType: WorkoutSetType = 'muscle_round'
): WorkoutSetBlock[] {
  const hasTopSet = blocks.some((b) => b.type === 'top_set');
  const suggestedType: WorkoutSetType = hasTopSet ? 'back_off' : defaultType;
  const meta = WORKOUT_SET_TYPE_META[suggestedType];
  return [
    ...blocks,
    {
      type: suggestedType,
      sets: 1,
      repRange: meta.defaultRepRange,
      volumeFactor: meta.defaultVolumeFactor,
    },
  ];
}

/**
 * Remove o bloco na posição informada, preservando sempre pelo menos 1 bloco no exercício.
 */
export function removeSetBlockAt(blocks: WorkoutSetBlock[], blockIdx: number): WorkoutSetBlock[] {
  if (blocks.length <= 1) return blocks;
  return blocks.filter((_, idx) => idx !== blockIdx);
}

/**
 * Filtra o catálogo de exercícios por termo de busca (nome, equipamento ou músculo primário)
 * e por grupamento muscular opcional, limitando a quantidade retornada para a UI.
 */
export function filterExercisesCatalog(
  exercises: Exercise[],
  muscleMap: Map<string, string>,
  search: string,
  muscleFilter: string,
  limit = 25
): Exercise[] {
  const q = search.trim().toLowerCase();
  return exercises
    .filter((e) => {
      if (muscleFilter && e.primaryMuscleId !== muscleFilter) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.equipment.toLowerCase().includes(q) ||
        (muscleMap.get(e.primaryMuscleId) || '').toLowerCase().includes(q)
      );
    })
    .slice(0, limit);
}
