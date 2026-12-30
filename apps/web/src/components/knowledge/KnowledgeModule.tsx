import type { UserNote } from '@meu-espaco/shared';
import { BookOpen, NotebookPen, Search, X } from 'lucide-react';
import { type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import {
  KNOWLEDGE_ARTICLES,
  KNOWLEDGE_CATEGORIES,
  filterKnowledgeArticles,
  findKnowledgeArticleBySlug,
  type KnowledgeArticle,
  type KnowledgeCategoryId,
} from '../../data/knowledge';
import { useUserNotes } from '../../hooks/useUserNotes';
import { USER_NOTE_SLUG_PREFIX, filterUserNotes } from '../../lib/notesHelpers';
import { KnowledgeArticleCard } from './KnowledgeArticleCard';
import { KnowledgeArticleReader } from './KnowledgeArticleReader';
import { UserNoteCard } from './UserNoteCard';
import { UserNoteReader } from './UserNoteReader';
import { UserNotesEditorWorkspace } from './UserNotesEditorWorkspace';

export interface KnowledgeModuleProps {
  initialSlug?: string | null;
  onSlugChange?: (slug: string | null) => void;
  topBanner?: ReactNode;
  syncTick?: number;
}

type LibraryFilterTab = KnowledgeCategoryId | 'all' | 'minhas-notas';

/**
 * Página editorial da Biblioteca & Teoria de Treino e Nutrição, estruturada como um blog
 * com abas por tema, busca instantânea, cartões de artigos, leitor detalhado com gráficos
 * e editor secundário para notas pessoais em Markdown.
 */
export function KnowledgeModule({
  initialSlug = null,
  onSlugChange,
  topBanner,
  syncTick = 0,
}: KnowledgeModuleProps) {
  const [selectedCategory, setSelectedCategory] = useState<LibraryFilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSlug, setActiveSlug] = useState<string | null>(initialSlug);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editorNoteId, setEditorNoteId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const userNotes = useUserNotes(syncTick);

  useEffect(() => {
    if (initialSlug !== undefined) {
      setActiveSlug(initialSlug);
    }
  }, [initialSlug]);

  const activeUserNote = useMemo<UserNote | null>(() => {
    if (!activeSlug || !activeSlug.startsWith(USER_NOTE_SLUG_PREFIX)) return null;
    const noteSlug = activeSlug.slice(USER_NOTE_SLUG_PREFIX.length);
    return userNotes.notes.find((n) => n.slug === noteSlug) ?? null;
  }, [activeSlug, userNotes.notes]);

  const activeArticle = useMemo(
    () =>
      activeSlug && !activeSlug.startsWith(USER_NOTE_SLUG_PREFIX)
        ? findKnowledgeArticleBySlug(activeSlug)
        : null,
    [activeSlug]
  );

  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'minhas-notas') return [];
    return filterKnowledgeArticles(selectedCategory, searchQuery);
  }, [selectedCategory, searchQuery]);

  const filteredUserNotes = useMemo(() => {
    if (selectedCategory !== 'all' && selectedCategory !== 'minhas-notas') return [];
    return filterUserNotes(userNotes.notes, searchQuery);
  }, [selectedCategory, searchQuery, userNotes.notes]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const article of KNOWLEDGE_ARTICLES) {
      counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
    }
    return counts;
  }, []);

  const handleSelectArticle = (article: KnowledgeArticle) => {
    setEditorOpen(false);
    setActiveSlug(article.slug);
    onSlugChange?.(article.slug);
    scrollRef.current?.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const handleSelectUserNote = (note: UserNote) => {
    const fullSlug = `${USER_NOTE_SLUG_PREFIX}${note.slug}`;
    setEditorOpen(false);
    setActiveSlug(fullSlug);
    onSlugChange?.(fullSlug);
    scrollRef.current?.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEditor = (noteId: string | null = null) => {
    setEditorNoteId(noteId);
    setEditorOpen(true);
    scrollRef.current?.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const handleBackToIndex = () => {
    setEditorOpen(false);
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
        {editorOpen ? (
          <UserNotesEditorWorkspace
            notes={userNotes.notes}
            initialNoteId={editorNoteId}
            saving={userNotes.saving}
            serverError={userNotes.error}
            onCreate={userNotes.createNote}
            onUpdate={userNotes.updateNote}
            onDelete={userNotes.deleteNote}
            onOpenReader={handleSelectUserNote}
            onClose={handleBackToIndex}
            onClearError={userNotes.clearError}
          />
        ) : activeUserNote ? (
          <UserNoteReader
            note={activeUserNote}
            onBack={handleBackToIndex}
            onEdit={(note) => handleOpenEditor(note.id)}
          />
        ) : activeArticle ? (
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
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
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

                {/* Ação secundária discreta + caixa de busca */}
                <div className="flex w-full shrink-0 flex-col gap-2.5 lg:w-80 lg:items-end">
                  <button
                    type="button"
                    onClick={() => handleOpenEditor(null)}
                    className="inline-flex self-start lg:self-end items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--primary)]/50 hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
                  >
                    <NotebookPen className="h-3.5 w-3.5 text-[var(--text-muted)]" />
                    <span>Editar notas</span>
                    {userNotes.notes.length > 0 && (
                      <span className="rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--text-muted)]">
                        {userNotes.notes.length}
                      </span>
                    )}
                  </button>

                  <label className="relative block w-full">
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

                {userNotes.notes.length > 0 && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={selectedCategory === 'minhas-notas'}
                    onClick={() => setSelectedCategory('minhas-notas')}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
                      selectedCategory === 'minhas-notas'
                        ? 'bg-[var(--primary)] text-white shadow-xs'
                        : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)]'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{
                        backgroundColor:
                          selectedCategory === 'minhas-notas' ? '#ffffff' : '#6366f1',
                      }}
                    />
                    <span>Minhas notas</span>
                    <span
                      className={
                        selectedCategory === 'minhas-notas'
                          ? 'opacity-85'
                          : 'text-[var(--text-muted)]'
                      }
                    >
                      ({userNotes.notes.length})
                    </span>
                  </button>
                )}
              </div>
            </section>

            {/* Articles & Personal Notes Grid */}
            {filteredArticles.length === 0 && filteredUserNotes.length === 0 ? (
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
              <div className="space-y-6">
                {filteredArticles.length > 0 && (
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

                {filteredUserNotes.length > 0 && (
                  <section aria-label="Minhas notas pessoais" className="space-y-3">
                    {selectedCategory === 'all' && (
                      <div className="flex items-center justify-between">
                        <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Minhas notas ({filteredUserNotes.length})
                        </h2>
                        <button
                          type="button"
                          onClick={() => handleOpenEditor(null)}
                          className="text-xs font-semibold text-[var(--primary)] hover:underline cursor-pointer"
                        >
                          Gerenciar notas
                        </button>
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredUserNotes.map((note) => (
                        <UserNoteCard
                          key={note.id}
                          note={note}
                          onSelect={handleSelectUserNote}
                        />
                      ))}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
