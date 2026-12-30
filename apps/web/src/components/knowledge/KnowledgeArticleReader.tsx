import {
  ArrowLeft,
  ArrowRight,
  BookOpenCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
} from 'lucide-react';
import { getKnowledgeCategoryMeta, type KnowledgeArticle } from '../../data/knowledge';
import { KnowledgeContentBlocks } from './KnowledgeContentBlocks';

export interface KnowledgeArticleReaderProps {
  article: KnowledgeArticle;
  previousArticle: KnowledgeArticle | null;
  nextArticle: KnowledgeArticle | null;
  onBack: () => void;
  onSelectArticle: (article: KnowledgeArticle) => void;
}

/**
 * Leitor editorial completo de um artigo da Biblioteca & Teoria, exibindo resumo
 * executivo (pontos-chave), blocos ricos com gráficos/tabelas, referências externas
 * e navegação sequencial entre artigos.
 */
export function KnowledgeArticleReader({
  article,
  previousArticle,
  nextArticle,
  onBack,
  onSelectArticle,
}: KnowledgeArticleReaderProps) {
  const categoryMeta = getKnowledgeCategoryMeta(article.category);

  return (
    <article className="mx-auto max-w-4xl pb-10">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[38px] items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-[var(--text)] hover:bg-[var(--bg-hover)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar aos artigos
        </button>

        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] px-3 py-1 font-semibold text-[var(--text)]">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: categoryMeta.accentColor }}
            />
            {categoryMeta.label}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 font-medium">
            <Clock className="h-3.5 w-3.5" />
            {article.readingMinutes} min de leitura
          </span>
        </div>
      </div>

      {/* Article header */}
      <header className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 sm:p-7 shadow-xs">
        <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-[var(--text)] leading-tight">
          {article.title}
        </h1>
        <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
          {article.subtitle}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-lg bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)]"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Key Takeaways */}
        <div className="mt-5 rounded-2xl border border-[var(--primary)]/25 bg-[var(--primary-soft)]/50 p-4">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--primary)]">
            <BookOpenCheck className="h-4 w-4" />
            Resumo em pontos-chave
          </div>
          <ul className="space-y-2">
            {article.keyTakeaways.map((point, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2 text-xs sm:text-sm leading-relaxed text-[var(--text)]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* Main editorial body */}
      <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 sm:p-7 shadow-xs">
        <KnowledgeContentBlocks blocks={article.blocks} />
      </div>

      {/* Curated references */}
      {article.references.length > 0 && (
        <section className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 sm:p-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Referências e leituras recomendadas
          </h2>
          <ul className="mt-3 space-y-3">
            {article.references.map((ref, idx) => (
              <li
                key={idx}
                className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[var(--text)]">{ref.label}</span>
                  {ref.url && (
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline"
                    >
                      Acessar referência
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
                <div className="mt-0.5 text-xs font-medium text-[var(--text-secondary)]">
                  {ref.author}
                </div>
                <p className="mt-1 text-xs text-[var(--text-muted)]">{ref.note}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Sequential navigation */}
      <nav
        aria-label="Navegação entre artigos"
        className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3"
      >
        {previousArticle ? (
          <button
            type="button"
            onClick={() => onSelectArticle(previousArticle)}
            className="flex flex-col items-start rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 text-left hover:border-[var(--primary)]/50 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)]">
              <ArrowLeft className="h-3.5 w-3.5" />
              Artigo anterior
            </span>
            <span className="mt-1 text-sm font-bold text-[var(--text)] line-clamp-2">
              {previousArticle.title}
            </span>
          </button>
        ) : (
          <div />
        )}

        {nextArticle && (
          <button
            type="button"
            onClick={() => onSelectArticle(nextArticle)}
            className="flex flex-col items-end rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-4 text-right hover:border-[var(--primary)]/50 cursor-pointer"
          >
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)]">
              Próximo artigo
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
            <span className="mt-1 text-sm font-bold text-[var(--text)] line-clamp-2">
              {nextArticle.title}
            </span>
          </button>
        )}
      </nav>
    </article>
  );
}
