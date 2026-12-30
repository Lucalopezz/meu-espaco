export const KNOWLEDGE_ARTICLE_COUNT = 14;

export type KnowledgeCategoryId =
  | 'principios'
  | 'divisoes'
  | 'tecnicas'
  | 'nutricao'
  | 'recuperacao'
  | 'tutoriais';

export type KnowledgeChartId =
  | 'rir-recruitment'
  | 'volume-fatigue-curve'
  | 'double-progression'
  | 'frequency-mps'
  | 'set-techniques-equiv'
  | 'deload-supercompensation'
  | 'macros-by-phase'
  | 'nutrient-timing-curve';

export interface KnowledgeCategoryMeta {
  id: KnowledgeCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  accentColor: string;
}

export interface KnowledgeExampleCard {
  badge: string;
  title: string;
  subtitle?: string;
  bullets: string[];
}

export type KnowledgeBlock =
  | { type: 'heading'; title: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | {
      type: 'callout';
      variant: 'tip' | 'warning' | 'app' | 'quote';
      title: string;
      text: string;
    }
  | {
      type: 'table';
      caption?: string;
      headers: string[];
      rows: string[][];
    }
  | {
      type: 'chart';
      chartId: KnowledgeChartId;
      title: string;
      subtitle: string;
    }
  | {
      type: 'image';
      src: string;
      alt: string;
      caption?: string;
    }
  | {
      type: 'example_cards';
      title?: string;
      cards: KnowledgeExampleCard[];
    };

export interface KnowledgeReference {
  label: string;
  author: string;
  url?: string;
  note: string;
}

export interface KnowledgeArticle {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: KnowledgeCategoryId;
  readingMinutes: number;
  tags: string[];
  featured?: boolean;
  keyTakeaways: string[];
  blocks: KnowledgeBlock[];
  references: KnowledgeReference[];
}
