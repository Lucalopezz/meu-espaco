import type { UserNote } from '@meu-espaco/shared';
import type { Db } from '../db/index.js';
import { estimateMarkdownReadingMinutes } from '../utils/notes.js';

export interface CreateUserNoteRepoInput {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  tags: string[];
  contentMd: string;
  pinned: boolean;
  now: string;
}

export interface UpdateUserNoteRepoInput {
  slug?: string;
  title?: string;
  subtitle?: string;
  tags?: string[];
  contentMd?: string;
  pinned?: boolean;
  updatedAt: string;
}

interface RawUserNoteRow {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  tags_json: string;
  content_md: string;
  pinned: number;
  created_at: string;
  updated_at: string;
}

/**
 * Converte a coluna JSON `tags_json` em um array de strings seguro.
 */
function parseTagsJson(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

/**
 * Mapeia uma linha da tabela `user_notes` para o contrato público `UserNote`.
 */
function mapUserNoteRow(row: RawUserNoteRow): UserNote {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    tags: parseTagsJson(row.tags_json),
    contentMd: row.content_md,
    pinned: Boolean(row.pinned),
    readingMinutes: estimateMarkdownReadingMinutes(row.content_md),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export class NotesRepository {
  constructor(private readonly db: Db) {}

  listNotes(): UserNote[] {
    const rows = this.db
      .prepare('SELECT * FROM user_notes ORDER BY pinned DESC, updated_at DESC, id DESC')
      .all() as unknown as RawUserNoteRow[];
    return rows.map(mapUserNoteRow);
  }

  getNoteById(id: string): UserNote | null {
    const row = this.db.prepare('SELECT * FROM user_notes WHERE id = ?').get(id) as
      | RawUserNoteRow
      | undefined;
    return row ? mapUserNoteRow(row) : null;
  }

  slugExists(slug: string, excludeId?: string): boolean {
    const row = excludeId
      ? this.db.prepare('SELECT 1 FROM user_notes WHERE slug = ? AND id != ? LIMIT 1').get(slug, excludeId)
      : this.db.prepare('SELECT 1 FROM user_notes WHERE slug = ? LIMIT 1').get(slug);
    return Boolean(row);
  }

  createNote(input: CreateUserNoteRepoInput): UserNote {
    this.db
      .prepare(
        `INSERT INTO user_notes
         (id, slug, title, subtitle, tags_json, content_md, pinned, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.slug,
        input.title,
        input.subtitle,
        JSON.stringify(input.tags),
        input.contentMd,
        input.pinned ? 1 : 0,
        input.now,
        input.now
      );

    const created = this.getNoteById(input.id);
    if (!created) throw new Error('Falha ao criar nota.');
    return created;
  }

  updateNote(id: string, patch: UpdateUserNoteRepoInput): UserNote | null {
    const existing = this.getNoteById(id);
    if (!existing) return null;

    this.db
      .prepare(
        `UPDATE user_notes
         SET slug = ?, title = ?, subtitle = ?, tags_json = ?, content_md = ?, pinned = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        patch.slug ?? existing.slug,
        patch.title ?? existing.title,
        patch.subtitle ?? existing.subtitle,
        JSON.stringify(patch.tags ?? existing.tags),
        patch.contentMd ?? existing.contentMd,
        (patch.pinned ?? existing.pinned) ? 1 : 0,
        patch.updatedAt,
        id
      );

    return this.getNoteById(id);
  }

  deleteNote(id: string): boolean {
    const info = this.db.prepare('DELETE FROM user_notes WHERE id = ?').run(id);
    return Number(info.changes) > 0;
  }
}
