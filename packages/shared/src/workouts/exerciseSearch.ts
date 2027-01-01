import type { Exercise } from './exercises.js';

export interface ExerciseSearchOptions {
  query?: string;
  muscleId?: string;
  includeSecondaryMuscles?: boolean;
  muscleNamesById?: ReadonlyMap<string, string> | Record<string, string>;
  limit?: number;
}

interface TokenMatchResult {
  score: number;
  matchedInName: boolean;
  nameWordIndex: number;
}

/**
 * Normaliza texto para busca flexível: remove acentos/diacríticos, converte para
 * minúsculas e substitui pontuação ou separadores por espaços simples.
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Quebra uma string de busca em tokens normalizados não vazios (preservando
 * identificadores curtos relevantes como `t` em "barra t" e números como `45`).
 */
export function tokenizeSearchText(value: string): string[] {
  const normalized = normalizeSearchText(value);
  return normalized ? normalized.split(' ') : [];
}

/**
 * Calcula a distância de edição (Levenshtein) entre duas palavras, com corte
 * antecipado quando a diferença de tamanho já ultrapassa `maxDistance`.
 */
function boundedLevenshtein(a: string, b: string, maxDistance: number): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > maxDistance) return maxDistance + 1;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);
  for (let j = 0; j <= b.length; j += 1) prev[j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    let rowMin = curr[0];
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= b.length; j += 1) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      const val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      curr[j] = val;
      if (val < rowMin) rowMin = val;
    }
    if (rowMin > maxDistance) return maxDistance + 1;
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

/**
 * Verifica se `query` é uma subsequência ordenada de `word` iniciando pela mesma letra
 * (útil para abreviações como `rmd` → `remada` ou `sup` → `supino`).
 */
function isAnchoredSubsequence(query: string, word: string): boolean {
  if (query.length < 3 || word.length < query.length || query[0] !== word[0]) return false;
  let qi = 0;
  for (let wi = 0; wi < word.length && qi < query.length; wi += 1) {
    if (word[wi] === query[qi]) qi += 1;
  }
  return qi === query.length;
}

/**
 * Calcula a similaridade em `[0, 1]` de um único token de consulta contra uma palavra alvo,
 * priorizando correspondência exata, prefixo, substring, erro leve de digitação e subsequência.
 */
function scoreTokenAgainstWord(token: string, word: string): number {
  if (word === token) return 1;

  if (token.length === 1) {
    // Tokens de 1 caractere (ex.: "t" em "remada t") pontuam alto apenas em palavra exata;
    // prefixo de palavra longa recebe peso baixo para não empatar com "barra t".
    return word.startsWith(token) ? 0.25 : 0;
  }

  if (word.startsWith(token)) {
    return 0.86 + 0.12 * (token.length / word.length);
  }

  if (token.length >= 3 && word.includes(token)) {
    return 0.72 + 0.08 * (token.length / word.length);
  }

  if (token.length >= 3) {
    const maxDist = token.length <= 5 ? 1 : 2;
    const fullDist = boundedLevenshtein(token, word, maxDist);
    let bestFuzzy = 0;

    if (fullDist <= maxDist) {
      const ratio = 1 - fullDist / Math.max(token.length, word.length);
      bestFuzzy = Math.max(bestFuzzy, 0.55 + ratio * 0.25);
    }

    if (word.length > token.length) {
      const prefixDist = boundedLevenshtein(token, word.slice(0, token.length), maxDist);
      if (prefixDist <= maxDist) {
        const ratio = 1 - prefixDist / token.length;
        bestFuzzy = Math.max(bestFuzzy, 0.52 + ratio * 0.24);
      }
    }

    if (bestFuzzy > 0) return bestFuzzy;

    if (isAnchoredSubsequence(token, word)) {
      return 0.52 + 0.14 * (token.length / word.length);
    }
  }

  return 0;
}

/**
 * Encontra a melhor pontuação de um token contra uma lista de palavras de um campo.
 */
function bestWordScore(token: string, words: string[]): { score: number; index: number } {
  let best = 0;
  let bestIndex = -1;
  for (let i = 0; i < words.length; i += 1) {
    const s = scoreTokenAgainstWord(token, words[i]);
    if (s > best) {
      best = s;
      bestIndex = i;
      if (best >= 1) break;
    }
  }
  return { score: best, index: bestIndex };
}

/**
 * Resolve o nome legível de um grupo muscular a partir de um `Map` ou objeto simples.
 */
function lookupMuscleName(
  muscleId: string,
  muscleNamesById?: ReadonlyMap<string, string> | Record<string, string>
): string {
  if (!muscleNamesById) return muscleId;
  if (muscleNamesById instanceof Map) {
    return muscleNamesById.get(muscleId) ?? muscleId;
  }
  return (muscleNamesById as Record<string, string>)[muscleId] ?? muscleId;
}

/**
 * Calcula a pontuação de relevância de um exercício para uma consulta livre,
 * combinando múltiplos tokens fora de ordem, tolerância a acentos/erros leves de digitação
 * e pesos por campo (`name` > `equipment` > músculo primário > notas/secundários).
 * Retorna `0` quando o exercício não atinge relevância mínima.
 */
export function scoreExerciseMatch(
  exercise: Exercise,
  query: string,
  muscleNamesById?: ReadonlyMap<string, string> | Record<string, string>
): number {
  const normQuery = normalizeSearchText(query);
  if (!normQuery) return 1;

  const queryTokens = normQuery.split(' ');
  const normName = normalizeSearchText(exercise.name);
  const nameWords = normName ? normName.split(' ') : [];
  const equipmentWords = tokenizeSearchText(exercise.equipment);
  const primaryMuscleWords = tokenizeSearchText(
    lookupMuscleName(exercise.primaryMuscleId, muscleNamesById)
  );
  const secondaryMuscleWords = exercise.secondaryMuscles.flatMap((s) =>
    tokenizeSearchText(lookupMuscleName(s.muscleGroupId, muscleNamesById))
  );
  const noteWords = tokenizeSearchText(exercise.notes);

  const tokenResults: TokenMatchResult[] = queryTokens.map((token) => {
    const nameMatch = bestWordScore(token, nameWords);
    const equipMatch = bestWordScore(token, equipmentWords);
    const primMatch = bestWordScore(token, primaryMuscleWords);
    const extraMatch = bestWordScore(token, [...noteWords, ...secondaryMuscleWords]);

    const weightedName = nameMatch.score * 1.0;
    const weightedEquip = equipMatch.score * 0.78;
    const weightedPrim = primMatch.score * 0.74;
    const weightedExtra = extraMatch.score * 0.56;

    const bestScore = Math.max(weightedName, weightedEquip, weightedPrim, weightedExtra);
    return {
      score: bestScore,
      matchedInName: nameMatch.score >= 0.45 && weightedName >= bestScore - 0.05,
      nameWordIndex: nameMatch.score >= 0.45 ? nameMatch.index : -1,
    };
  });

  const strongMatches = tokenResults.filter((r) => r.score >= 0.42).length;
  const anyPositive = tokenResults.filter((r) => r.score >= 0.25).length;
  const avgScore =
    tokenResults.reduce((acc, r) => acc + r.score, 0) / Math.max(1, tokenResults.length);

  // Critério de corte para evitar ruído em buscas multi-token (ex.: "remada t" não deve trazer qualquer remada)
  const hasContiguousName = normName.includes(normQuery);
  if (!hasContiguousName) {
    if (queryTokens.length === 1) {
      if (tokenResults[0].score < 0.42) return 0;
    } else {
      const coverage = strongMatches / queryTokens.length;
      const allSoftMatched = anyPositive === queryTokens.length && avgScore >= 0.52;
      if (coverage < 0.66 && !allSoftMatched) return 0;
      if (avgScore < 0.45) return 0;
    }
  }

  let total = avgScore * 60;

  if (normName === normQuery) total += 100;
  else if (normName.startsWith(normQuery)) total += 48;
  else if (hasContiguousName) total += 28;

  const allTokensStrong = strongMatches === queryTokens.length;
  const allInName = tokenResults.every((r) => r.matchedInName);

  if (allTokensStrong && allInName) {
    total += 34;
    // Bônus leve quando os tokens aparecem na mesma ordem relativa no nome
    let inOrder = true;
    let prevIdx = -1;
    for (const r of tokenResults) {
      if (r.nameWordIndex <= prevIdx) {
        inOrder = false;
        break;
      }
      prevIdx = r.nameWordIndex;
    }
    if (inOrder) total += 6;
  } else if (allTokensStrong) {
    total += 22;
  }

  if (exercise.performed) total += 1.5;
  // Desempate discreto favorecendo nomes mais diretos/curtos quando a pontuação empata
  total += Math.max(0, 2 - normName.length * 0.02);

  return Math.round(total * 1000) / 1000;
}

/**
 * Filtra e ordena exercícios por relevância usando busca flexível por tokens + similaridade
 * (ignorando acentos, pontuação e ordem das palavras), com filtros opcionais de grupamento e limite.
 */
export function searchExercises(
  exercises: readonly Exercise[],
  options: ExerciseSearchOptions = {}
): Exercise[] {
  const {
    query = '',
    muscleId,
    includeSecondaryMuscles = false,
    muscleNamesById,
    limit,
  } = options;

  const filteredByMuscle = muscleId
    ? exercises.filter((ex) => {
        if (ex.primaryMuscleId === muscleId) return true;
        if (!includeSecondaryMuscles) return false;
        return ex.secondaryMuscles.some((s) => s.muscleGroupId === muscleId);
      })
    : [...exercises];

  const trimmedQuery = query.trim();
  if (!trimmedQuery) {
    return typeof limit === 'number' ? filteredByMuscle.slice(0, limit) : filteredByMuscle;
  }

  const ranked = filteredByMuscle
    .map((exercise) => ({
      exercise,
      score: scoreExerciseMatch(exercise, trimmedQuery, muscleNamesById),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.exercise.performed !== b.exercise.performed) {
        return Number(b.exercise.performed) - Number(a.exercise.performed);
      }
      return a.exercise.name.localeCompare(b.exercise.name, 'pt-BR');
    })
    .map((entry) => entry.exercise);

  return typeof limit === 'number' ? ranked.slice(0, limit) : ranked;
}
