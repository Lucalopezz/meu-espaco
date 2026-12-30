import type { UserNote } from '@meu-espaco/shared';
import { ArrowRight, Clock, FileText, Pin } from 'lucide-react';
import { formatNoteDate } from '../../lib/notesHelpers';

export interface UserNoteCardProps {
  note: UserNote;
  onSelect: (note: UserNote) => void;
}

/**
 * Cartão editorial de pré-visualização para uma nota pessoal em Markdown criada pelo usuário.
 */
export function UserNoteCard({ note, onSelect }: UserNoteCardProps) {
  const updatedLabel = formatNoteDate(note.updatedAt);

  return (
    <button
      type="button"
      onClick={() => onSelect(note)}
      className="group flex h-full flex-col justify-between rounded-2xl border border-[var(--border)] bg-[var(--bg-elevated)] p-5 text-left transition hover:-translate-y-0.5 hover:border-[var(--primary)]/60 hover:shadow-md cursor-pointer"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[11px] font-bold text-indigo-500">
            <FileText className="h-3 w-3" />
            Nota pessoal
          </span>
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            {note.pinned && (
              <span
                title="Nota fixada"
                className="inline-flex items-center gap-1 rounded-full bg-[var(--primary-soft)] px-2 py-0.5 text-[10px] font-bold text-[var(--primary)]"
              >
                <Pin className="h-3 w-3" />
                Fixada
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {note.readingMinutes} min
            </span>
          </div>
        </div>

        <h3 className="mt-3 text-base font-bold leading-snug text-[var(--text)] group-hover:text-[var(--primary)] transition-colors">
          {note.title}
        </h3>
        {note.subtitle && (
          <p className="mt-1.5 line-clamp-3 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
            {note.subtitle}
          </p>
        )}
      </div>

      <div className="mt-4 pt-3 border-t border-[var(--border-light)] flex items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          {note.tags.length > 0 ? (
            note.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-secondary)]"
              >
                {tag}
              </span>
            ))
          ) : (
            <span className="text-[11px] text-[var(--text-muted)]">
              Atualizada em {updatedLabel}
            </span>
          )}
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[var(--primary)]">
          Ler
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </button>
  );
}
