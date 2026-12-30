import type { CreateUserNoteInput, UpdateUserNoteInput, UserNote } from '@meu-espaco/shared';
import { notFound } from '../http/errors.js';
import { makeId } from '../http/utils.js';
import type { NotesRepository } from '../repositories/notesRepo.js';
import { normalizeNoteTags, slugifyNoteTitle } from '../utils/notes.js';

export class NotesService {
  constructor(private readonly repo: NotesRepository) {}

  listNotes(): UserNote[] {
    return this.repo.listNotes();
  }

  getNote(id: string): UserNote {
    const note = this.repo.getNoteById(id);
    if (!note) throw notFound('Nota não encontrada.');
    return note;
  }

  /**
   * Cria uma nova nota pessoal em Markdown gerando um slug único e normalizando
   * título, resumo e tags antes da persistência no SQLite.
   */
  createNote(input: CreateUserNoteInput): UserNote {
    const title = input.title.trim();
    const slug = this.resolveUniqueSlug(slugifyNoteTitle(title));
    return this.repo.createNote({
      id: makeId('note'),
      slug,
      title,
      subtitle: (input.subtitle ?? '').trim(),
      tags: normalizeNoteTags(input.tags ?? []),
      contentMd: input.contentMd ?? '',
      pinned: Boolean(input.pinned),
      now: new Date().toISOString(),
    });
  }

  /**
   * Atualiza parcialmente uma nota existente, regenerando o slug de forma única
   * caso o título tenha sido alterado.
   */
  updateNote(id: string, input: UpdateUserNoteInput): UserNote {
    const existing = this.repo.getNoteById(id);
    if (!existing) throw notFound('Nota não encontrada.');

    const nextTitle = input.title !== undefined ? input.title.trim() : existing.title;
    const nextSlug =
      input.title !== undefined && nextTitle !== existing.title
        ? this.resolveUniqueSlug(slugifyNoteTitle(nextTitle), id)
        : existing.slug;

    const updated = this.repo.updateNote(id, {
      slug: nextSlug,
      title: nextTitle,
      subtitle: input.subtitle !== undefined ? input.subtitle.trim() : existing.subtitle,
      tags: input.tags !== undefined ? normalizeNoteTags(input.tags) : existing.tags,
      contentMd: input.contentMd !== undefined ? input.contentMd : existing.contentMd,
      pinned: input.pinned !== undefined ? input.pinned : existing.pinned,
      updatedAt: new Date().toISOString(),
    });

    if (!updated) throw notFound('Nota não encontrada.');
    return updated;
  }

  deleteNote(id: string): { deleted: string } {
    const ok = this.repo.deleteNote(id);
    if (!ok) throw notFound('Nota não encontrada.');
    return { deleted: id };
  }

  /**
   * Garante unicidade do slug adicionando sufixo numérico incremental (`-2`, `-3`, ...)
   * quando já existir outra nota com o mesmo slug base.
   */
  private resolveUniqueSlug(baseSlug: string, excludeId?: string): string {
    if (!this.repo.slugExists(baseSlug, excludeId)) return baseSlug;
    let suffix = 2;
    while (this.repo.slugExists(`${baseSlug}-${suffix}`, excludeId)) {
      suffix += 1;
    }
    return `${baseSlug}-${suffix}`;
  }
}
