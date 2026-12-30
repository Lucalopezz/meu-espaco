import { ArrowRight, Clock, Sparkles } from 'lucide-react';
import { getKnowledgeCategoryMeta, type KnowledgeArticle } from '../../data/knowledge';

export interface KnowledgeArticleCardProps {
  article: KnowledgeArticle;
  onSelect: (article: KnowledgeArticle) => void;
}

/**
 * Cartão editorial de visualização de artigo na grade da Biblioteca & Teoria.
 */
export function KnowledgeArticleCard({ article, onSelect }: KnowledgeArticleCardProps) {
  const categoryMeta = getKnowledgeCategoryMeta(article.category);

  return (
    <button
      type="button"
      onClick={() => onSelect(article)}
      className="group flex flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-left transition hover:border-[var(--primary)]/50 hover:shadow-md cursor-pointer"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-subtle)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--text)]">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: categoryMeta.accentColor }}
            />
            {categoryMeta.label}
          </span>

          <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
            {article.featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-soft)] px-2 py-0.5 font-semibold text-[var(--primary)]">
                <Sparkles className="h-3 w-3" />
                Essencial
              </span>
            )}
            <span className="inline-flex items-center gap-1 font-medium">
              <Clock className="h-3.5 w-3.5" />
              {article.readingMinutes} min
            </span>
          </div>
        </div>

        <h3 className="mt-3 text-base font-bold leading-snug text-[var(--text)] group-hover:text-[var(--primary)] transition-colors">
          {article.title}
        </h3>

        <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)] line-clamp-3">
          {article.subtitle}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {article.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[10.5px] font-medium text-[var(--text-secondary)]"
            >
              {tag}
            </span>
          ))}
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--primary)]">
          Ler
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </button>
  );
}
