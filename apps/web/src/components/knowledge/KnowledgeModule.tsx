import { BookOpen, Search, X } from 'lucide-react';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  KNOWLEDGE_ARTICLES,
  KNOWLEDGE_CATEGORIES,
  filterKnowledgeArticles,
  findKnowledgeArticleBySlug,
  type KnowledgeArticle,
  type KnowledgeCategoryId,
} from '../../data/knowledge';
import { KnowledgeArticleCard } from './KnowledgeArticleCard';
import { KnowledgeArticleReader } from './KnowledgeArticleReader';

export interface KnowledgeModuleProps {
  initialSlug?: string | null;
  onSlugChange?: (slug: string | null) => void;
  topBanner?: ReactNode;
}

/**
 * Página editorial da Biblioteca & Teoria de Treino e Nutrição, estruturada como um blog
 * com abas por tema, busca instantânea, cartões de artigos e leitor detalhado com gráficos.
 */
export function KnowledgeModule({
  initialSlug = null,
  onSlugChange,
  topBanner,
}: KnowledgeModuleProps) {
  const [selectedCategory, setSelectedCategory] = useState<KnowledgeCategoryId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSlug, setActiveSlug] = useState<string | null>(initialSlug);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialSlug !== undefined) {
      setActiveSlug(initialSlug);
    }
  }, [initialSlug]);

  const activeArticle = useMemo(
    () => (activeSlug ? findKnowledgeArticleBySlug(activeSlug) : null),
    [activeSlug]
  );

  const filteredArticles = useMemo(
    () => filterKnowledgeArticles(selectedCategory, searchQuery),
    [selectedCategory, searchQuery]
  );

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const article of KNOWLEDGE_ARTICLES) {
      counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const handleSelectArticle = (article: KnowledgeArticle) => {
    setActiveSlug(article.slug);
    onSlugChange?.(article.slug);
    scrollRef.current?.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const handleBackToIndex = () => {
    setActiveSlug(null);
    onSlugChange?.(null);
    scrollRef.current?.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const activeIndex = activeArticle
    ? KNOWLEDGE_ARTICLES.findIndex((a) => a.id === activeArticle.id)
    : -1;
  const previousArticle = activeIndex > 0 ? KNOWLEDGE_ARTICLES[activeIndex - 1] : null;
  const nextArticle =
    activeIndex >= 0 && activeIndex < KNOWLEDGE_ARTICLES.length - 1
      ? KNOWLEDGE_ARTICLES[activeIndex + 1]
      : null;

  return (
    <div ref={scrollRef} className="h-full overflow-y-auto bg-[var(--bg)]">
      {topBanner}
      <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
        {activeArticle ? (
          <KnowledgeArticleReader
            article={activeArticle}
            previousArticle={previousArticle}
            nextArticle={nextArticle}
            onBack={handleBackToIndex}
            onSelectArticle={handleSelectArticle}
          />
        ) : (
          <div className="space-y-6 pb-8">
            {/* Editorial Hero */}
            <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 sm:p-7 shadow-xs">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[var(--primary-soft)] px-3 py-1 text-xs font-bold text-[var(--primary)]">
                    <BookOpen className="h-3.5 w-3.5" />
                    Biblioteca & Teoria · {KNOWLEDGE_ARTICLES.length} guias práticos
                  </div>
                  <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
                    Base de conhecimento em treino e nutrição
                  </h1>
                  <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)]">
                    Guias diretos ao ponto fundamentados em alta intensidade, execução técnica
                    limpa, volume enxuto com frequência inteligente, progressão via logbook e
                    nutrição sustentável com nutrient timing.
                  </p>
                </div>

                {/* Search box */}
                <div className="w-full lg:w-80 shrink-0">
                  <label className="relative block">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar artigos, técnicas, divisões..."
                      aria-label="Buscar na biblioteca de teoria"
                      className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] py-2.5 pl-10 pr-9 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Limpar busca"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </label>
                </div>
              </div>

              {/* Category Tabs */}
              <div
                role="tablist"
                aria-label="Categorias da biblioteca"
                className="mt-5 flex items-center gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible pb-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === 'all'}
                  onClick={() => setSelectedCategory('all')}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                    selectedCategory === 'all'
                      ? 'bg-[var(--primary)] text-white shadow-xs'
                      : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)]'
                  }`}
                >
                  Todos ({KNOWLEDGE_ARTICLES.length})
                </button>

                {KNOWLEDGE_CATEGORIES.map((cat) => {
                  const active = selectedCategory === cat.id;
                  const count = categoryCounts.get(cat.id) ?? 0;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                        active
                          ? 'bg-[var(--primary)] text-white shadow-xs'
                          : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)]'
                      }`}
                    >
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{
                          backgroundColor: active ? '#ffffff' : cat.accentColor,
                        }}
                      />
                      <span>{cat.label}</span>
                      <span className={active ? 'opacity-85' : 'text-[var(--text-muted)]'}>
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Articles Grid */}
            {filteredArticles.length === 0 ? (
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-10 text-center">
                <p className="text-sm font-semibold text-[var(--text)]">
                  Nenhum artigo encontrado para “{searchQuery}”.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('all');
                  }}
                  className="mt-3 rounded-xl bg-[var(--primary)] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  Mostrar todos os artigos
                </button>
              </div>
            ) : (
              <section
                aria-label="Lista de artigos"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              >
                {filteredArticles.map((article) => (
                  <KnowledgeArticleCard
                    key={article.id}
                    article={article}
                    onSelect={handleSelectArticle}
                  />
                ))}
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
