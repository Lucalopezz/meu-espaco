import { RECOVERY_AND_NUTRITION_ARTICLES } from './recoveryAndNutrition';
import { REFERENCES_GUIDE_ARTICLES } from './referencesGuide';
import { SPLITS_AND_TECHNIQUES_ARTICLES } from './splitsAndTechniques';
import { TRAINING_PRINCIPLES_ARTICLES } from './trainingPrinciples';
import type { KnowledgeArticle, KnowledgeCategoryId, KnowledgeCategoryMeta } from './types';

export * from './types';

export const KNOWLEDGE_CATEGORIES: readonly KnowledgeCategoryMeta[] = [
  {
    id: 'principios',
    label: 'Princípios de Treino',
    shortLabel: 'Princípios',
    description: 'Tensão mecânica, intensidade real, logbook e sobrecarga progressiva.',
    accentColor: '#3b82f6',
  },
  {
    id: 'divisoes',
    label: 'Divisões & Volume',
    shortLabel: 'Divisões',
    description: 'Frequência semanal, volume enxuto sem extremismos e modelos de fichas.',
    accentColor: '#10b981',
  },
  {
    id: 'tecnicas',
    label: 'Técnicas & Execução',
    shortLabel: 'Técnicas',
    description: 'Estabilidade, aquecimento, Top Set/Back-off, Muscle Round e Rest-Pause.',
    accentColor: '#f59e0b',
  },
  {
    id: 'nutricao',
    label: 'Nutrição & Timing',
    shortLabel: 'Nutrição',
    description: 'Calorias, macros por fase, aderência e nutrient timing pré/pós-treino.',
    accentColor: '#8b5cf6',
  },
  {
    id: 'recuperacao',
    label: 'Recuperação & Deload',
    shortLabel: 'Recuperação',
    description: 'Fadiga sistêmica, sono, cardio inteligente e protocolos de deload.',
    accentColor: '#06b6d4',
  },
  {
    id: 'referencias',
    label: 'Referências & Cursos',
    shortLabel: 'Referências',
    description: 'Curadoria de treinadores, cursos recomendados e base científica.',
    accentColor: '#ec4899',
  },
] as const;

export const KNOWLEDGE_ARTICLES: readonly KnowledgeArticle[] = [
  ...TRAINING_PRINCIPLES_ARTICLES,
  ...SPLITS_AND_TECHNIQUES_ARTICLES,
  ...RECOVERY_AND_NUTRITION_ARTICLES,
  ...REFERENCES_GUIDE_ARTICLES,
];

/**
 * Retorna os metadados visuais (rótulo, descrição e cor) de uma categoria da biblioteca.
 */
export function getKnowledgeCategoryMeta(id: KnowledgeCategoryId): KnowledgeCategoryMeta {
  return (
    KNOWLEDGE_CATEGORIES.find((cat) => cat.id === id) ?? KNOWLEDGE_CATEGORIES[0]
  );
}

/**
 * Normaliza texto para busca insensível a maiúsculas e acentos na biblioteca de artigos.
 */
function normalizeSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

/**
 * Filtra os artigos da biblioteca por categoria opcional e termo de busca livre
 * (título, subtítulo, tags e pontos-chave).
 */
export function filterKnowledgeArticles(
  category: KnowledgeCategoryId | 'all',
  query: string
): KnowledgeArticle[] {
  const q = normalizeSearch(query);
  return KNOWLEDGE_ARTICLES.filter((article) => {
    if (category !== 'all' && article.category !== category) return false;
    if (!q) return true;
    const haystack = normalizeSearch(
      [article.title, article.subtitle, ...article.tags, ...article.keyTakeaways].join(' ')
    );
    return haystack.includes(q);
  });
}

/**
 * Localiza um artigo da biblioteca pelo seu slug único.
 */
export function findKnowledgeArticleBySlug(slug: string): KnowledgeArticle | null {
  return KNOWLEDGE_ARTICLES.find((article) => article.slug === slug) ?? null;
}
