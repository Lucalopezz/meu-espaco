import type { UserNote } from '@meu-espaco/shared';
import { ArrowLeft, Clock, FileEdit, FileText, Pin } from 'lucide-react';
import { formatNoteDate } from '../../lib/notesHelpers';
import { MarkdownPreview } from './MarkdownPreview';

export interface UserNoteReaderProps {
  note: UserNote;
  onBack: () => void;
  onEdit: (note: UserNote) => void;
}

/**
 * Leitor editorial dedicado para visualizar uma nota pessoal em Markdown com atalho
 * rápido para voltar ao índice ou abrir o editor.
 */
export function UserNoteReader({ note, onBack, onEdit }: UserNoteReaderProps) {
  const updatedLabel = formatNoteDate(note.updatedAt);

  return (
    <article className="mx-auto max-w-4xl space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar aos artigos
        </button>

        <button
          type="button"
          onClick={() => onEdit(note)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-elevated)] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[var(--text-secondary)] transition hover:border-[var(--primary)]/50 hover:bg-[var(--bg-hover)] hover:text-[var(--text)] cursor-pointer"
        >
          <FileEdit className="h-4 w-4 text-[var(--primary)]" />
          Editar nota
        </button>
      </div>

      <header className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 font-bold text-indigo-500">
            <FileText className="h-3.5 w-3.5" />
            Nota pessoal
          </span>
          {note.pinned && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-soft)] px-2.5 py-1 font-bold text-[var(--primary)]">
              <Pin className="h-3 w-3" />
              Fixada
            </span>
          )}
          <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
            <Clock className="h-3.5 w-3.5" />
            {note.readingMinutes} min de leitura
          </span>
          {updatedLabel && (
            <span className="text-[var(--text-muted)]">· Atualizada em {updatedLabel}</span>
          )}
        </div>

        <h1 className="mt-4 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text)]">
          {note.title}
        </h1>
        {note.subtitle && (
          <p className="mt-2 text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
            {note.subtitle}
          </p>
        )}

        {note.tags.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {note.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[var(--bg-subtle)] px-2.5 py-0.5 text-xs font-medium text-[var(--text-secondary)]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </header>

      <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-6 sm:p-8 shadow-xs">
        <MarkdownPreview content={note.contentMd} />
      </section>
    </article>
  );
}
