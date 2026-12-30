import type { CreateUserNoteInput, UpdateUserNoteInput, UserNote } from '@meu-espaco/shared';
import {
  ArrowLeft,
  Bold,
  CheckSquare,
  Code,
  Columns2,
  Eye,
  FilePlus2,
  Heading2,
  Italic,
  List,
  Pencil,
  Pin,
  Quote,
  Save,
  Table2,
  Trash2,
} from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { formatNoteDate, insertMarkdownSnippet, parseTagsCsv } from '../../lib/notesHelpers';
import { MarkdownPreview } from './MarkdownPreview';

type EditorViewMode = 'write' | 'preview' | 'split';

export interface UserNotesEditorWorkspaceProps {
  notes: UserNote[];
  initialNoteId?: string | null;
  saving: boolean;
  serverError: string | null;
  onCreate: (payload: CreateUserNoteInput) => Promise<UserNote>;
  onUpdate: (id: string, payload: UpdateUserNoteInput) => Promise<UserNote>;
  onDelete: (id: string) => Promise<void>;
  onOpenReader: (note: UserNote) => void;
  onClose: () => void;
  onClearError: () => void;
}

const MARKDOWN_TOOLS = [
  { label: 'Título', icon: Heading2, prefix: '\n## ', suffix: '', placeholder: 'Subtítulo' },
  { label: 'Negrito', icon: Bold, prefix: '**', suffix: '**', placeholder: 'destaque' },
  { label: 'Itálico', icon: Italic, prefix: '*', suffix: '*', placeholder: 'itálico' },
  { label: 'Lista', icon: List, prefix: '\n- ', suffix: '', placeholder: 'Item da lista' },
  { label: 'Checklist', icon: CheckSquare, prefix: '\n- [ ] ', suffix: '', placeholder: 'Tarefa' },
  { label: 'Citação', icon: Quote, prefix: '\n> ', suffix: '', placeholder: 'Observação importante' },
  { label: 'Código', icon: Code, prefix: '\n```\n', suffix: '\n```\n', placeholder: 'código ou bloco' },
  {
    label: 'Tabela',
    icon: Table2,
    prefix: '\n| Coluna 1 | Coluna 2 |\n| --- | --- |\n| ',
    suffix: ' | Valor |\n',
    placeholder: 'Item',
  },
] as const;

/**
 * Área secundária de criação e edição de notas pessoais em Markdown na Biblioteca,
 * permitindo escrever ou colar Markdown livremente com pré-visualização ao vivo.
 */
export function UserNotesEditorWorkspace({
  notes,
  initialNoteId = null,
  saving,
  serverError,
  onCreate,
  onUpdate,
  onDelete,
  onOpenReader,
  onClose,
  onClearError,
}: UserNotesEditorWorkspaceProps) {
  const [selectedId, setSelectedId] = useState<string | null>(initialNoteId);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [contentMd, setContentMd] = useState('');
  const [pinned, setPinned] = useState(false);
  const [viewMode, setViewMode] = useState<EditorViewMode>('write');
  const [localError, setLocalError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const selectedNote = selectedId ? notes.find((n) => n.id === selectedId) ?? null : null;

  const hydrateDraft = (note: UserNote | null) => {
    setSelectedId(note?.id ?? null);
    setTitle(note?.title ?? '');
    setSubtitle(note?.subtitle ?? '');
    setTagsText(note?.tags.join(', ') ?? '');
    setContentMd(note?.contentMd ?? '');
    setPinned(note?.pinned ?? false);
    setLocalError(null);
    setConfirmDelete(false);
    onClearError();
  };

  useEffect(() => {
    if (initialNoteId) {
      const target = notes.find((n) => n.id === initialNoteId) ?? null;
      hydrateDraft(target);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialNoteId]);

  const handleNewNote = () => {
    hydrateDraft(null);
    setSavedNotice(null);
  };

  const handleSelectNote = (note: UserNote) => {
    hydrateDraft(note);
    setSavedNotice(null);
  };

  const handleApplyTool = (prefix: string, suffix: string, placeholder: string) => {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? contentMd.length;
    const end = el?.selectionEnd ?? contentMd.length;
    const result = insertMarkdownSnippet(contentMd, start, end, prefix, suffix, placeholder);
    setContentMd(result.nextValue);
    if (viewMode === 'preview') setViewMode('write');
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(result.nextCursorStart, result.nextCursorEnd);
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSavedNotice(null);
    onClearError();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setLocalError('Informe um título para a nota.');
      return;
    }

    const payload = {
      title: trimmedTitle,
      subtitle: subtitle.trim(),
      tags: parseTagsCsv(tagsText),
      contentMd,
      pinned,
    };

    try {
      if (selectedNote) {
        const updated = await onUpdate(selectedNote.id, payload);
        hydrateDraft(updated);
        setSavedNotice('Nota atualizada com sucesso.');
      } else {
        const created = await onCreate(payload);
        hydrateDraft(created);
        setSavedNotice('Nota criada com sucesso.');
      }
    } catch {
      // Erro exibido via serverError
    }
  };

  const handleDelete = async () => {
    if (!selectedNote) return;
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    try {
      await onDelete(selectedNote.id);
      hydrateDraft(null);
      setSavedNotice('Nota excluída.');
    } catch {
      // Erro exibido via serverError
    }
  };

  const displayedError = localError ?? serverError;

  return (
    <div className="space-y-5 pb-10">
      {/* Barra superior */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar à Biblioteca
          </button>
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-[var(--text)]">
              Minhas notas em Markdown
            </h1>
            <p className="text-xs text-[var(--text-secondary)]">
              Escreva ou cole qualquer anotação em Markdown — salvo localmente no seu SQLite.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleNewNote}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary)] px-3.5 py-2 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--primary-hover)] cursor-pointer"
        >
          <FilePlus2 className="h-4 w-4" />
          Nova nota
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Lista lateral de notas pessoais */}
        <aside className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-3.5 lg:col-span-4 xl:col-span-3">
          <div className="mb-2.5 flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Salvas ({notes.length})
            </span>
          </div>

          {notes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg)] p-4 text-center text-xs text-[var(--text-secondary)]">
              Nenhuma nota pessoal ainda. Preencha o formulário ao lado para criar a primeira.
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[60vh] overflow-y-auto pr-0.5">
              {notes.map((note) => {
                const active = note.id === selectedId;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => handleSelectNote(note)}
                    className={`w-full rounded-xl border px-3 py-2.5 text-left transition cursor-pointer ${
                      active
                        ? 'border-[var(--primary)] bg-[var(--primary-soft)]/70'
                        : 'border-transparent bg-[var(--bg)] hover:border-[var(--border)] hover:bg-[var(--bg-hover)]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="line-clamp-2 text-sm font-semibold text-[var(--text)]">
                        {note.title}
                      </span>
                      {note.pinned && <Pin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--primary)]" />}
                    </div>
                    <div className="mt-1 text-[11px] text-[var(--text-muted)]">
                      {formatNoteDate(note.updatedAt)} · {note.readingMinutes} min
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Formulário + Editor Markdown */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 sm:p-6 lg:col-span-8 xl:col-span-9"
        >
          {displayedError && (
            <div
              role="alert"
              className="rounded-xl border border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--danger)]"
            >
              {displayedError}
            </div>
          )}

          {savedNotice && (
            <div
              role="status"
              className="rounded-xl border border-[var(--success)]/30 bg-[var(--success-soft)] px-3.5 py-2.5 text-sm font-medium text-[var(--success)]"
            >
              {savedNotice}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="note-title"
                className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Título da nota
              </label>
              <input
                id="note-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Protocolo de mobilidade ou anotações do mesociclo"
                disabled={saving}
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="note-subtitle"
                className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Resumo curto (opcional)
              </label>
              <input
                id="note-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Breve descrição para aparecer no cartão"
                disabled={saving}
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="note-tags"
                className="mb-1 block text-xs font-semibold text-[var(--text-secondary)]"
              >
                Tags (separadas por vírgula)
              </label>
              <input
                id="note-tags"
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Ex.: treino, lembrete, suplementos"
                disabled={saving}
                className="h-10 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
          </div>

          {/* Barra de ferramentas Markdown + seletor de visualização */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1">
                {MARKDOWN_TOOLS.map(({ label, icon: Icon, prefix, suffix, placeholder }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => handleApplyTool(prefix, suffix, placeholder)}
                    title={label}
                    aria-label={`Inserir ${label}`}
                    className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                ))}
              </div>

              <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg)] p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setViewMode('write')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                    viewMode === 'write'
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                  }`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Escrever
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('preview')}
                  className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                    viewMode === 'preview'
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Pré-visualizar
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('split')}
                  className={`hidden md:inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition cursor-pointer ${
                    viewMode === 'split'
                      ? 'bg-[var(--primary)] text-white'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text)]'
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  Lado a lado
                </button>
              </div>
            </div>

            {/* Área de edição / pré-visualização */}
            <div
              className={
                viewMode === 'split'
                  ? 'grid grid-cols-1 gap-4 md:grid-cols-2'
                  : 'grid grid-cols-1'
              }
            >
              {(viewMode === 'write' || viewMode === 'split') && (
                <div>
                  <label htmlFor="note-content-md" className="sr-only">
                    Conteúdo em Markdown
                  </label>
                  <textarea
                    ref={textareaRef}
                    id="note-content-md"
                    rows={14}
                    value={contentMd}
                    onChange={(e) => setContentMd(e.target.value)}
                    placeholder={`# Título da anotação\n\nEscreva ou cole qualquer texto em **Markdown** aqui...\n\n- Lista de itens\n- [ ] Checklist`}
                    disabled={saving}
                    className="min-h-[320px] w-full resize-y rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 font-mono text-sm leading-6 text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)] focus:outline-none"
                  />
                </div>
              )}

              {(viewMode === 'preview' || viewMode === 'split') && (
                <div className="min-h-[320px] max-h-[520px] overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--bg)] p-4">
                  <MarkdownPreview
                    content={contentMd}
                    emptyMessage="Comece a escrever ou cole um texto em Markdown para visualizar o resultado aqui."
                  />
                </div>
              )}
            </div>
          </div>

          {/* Rodapé de ações */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-light)] pt-4">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[var(--text-secondary)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
                className="h-4 w-4 rounded border-[var(--border)] accent-[var(--primary)]"
              />
              <Pin className="h-3.5 w-3.5 text-[var(--primary)]" />
              Fixar no topo das minhas notas
            </label>

            <div className="flex flex-wrap items-center gap-2">
              {selectedNote && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenReader(selectedNote)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs sm:text-sm font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
                  >
                    <Eye className="h-4 w-4" />
                    Abrir leitura
                  </button>

                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={saving}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-[var(--danger)]/35 bg-[var(--danger-soft)] px-3.5 text-xs sm:text-sm font-semibold text-[var(--danger)] hover:opacity-90 disabled:opacity-60 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                    {confirmDelete ? 'Confirmar exclusão' : 'Excluir'}
                  </button>
                </>
              )}

              <button
                type="submit"
                disabled={saving}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[var(--primary)] px-4 text-xs sm:text-sm font-semibold text-white shadow-xs transition hover:bg-[var(--primary-hover)] disabled:opacity-60 cursor-pointer"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Salvando...' : selectedNote ? 'Salvar alterações' : 'Criar nota'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
