import type { CheckinImageMime, CheckinPhoto, CheckinPhotoPose } from '@meu-espaco/shared';
import type { Db } from '../db/index.js';
import { generateOpaqueToken } from '../utils/authCrypto.js';
import { deriveMediaKey } from '../utils/mediaCrypto.js';

const MEDIA_KEY_META_KEY = 'media_encryption_key';

export interface ProgressPhotoRecord {
  id: string;
  logDate: string;
  pose: CheckinPhotoPose;
  mimeType: CheckinImageMime;
  sizeBytes: number;
  storageFilename: string;
  notes: string;
  createdAt: string;
}

export interface CreateProgressPhotoRepoInput {
  id: string;
  logDate: string;
  pose: CheckinPhotoPose;
  mimeType: CheckinImageMime;
  sizeBytes: number;
  storageFilename: string;
  notes: string;
  createdAt: string;
}

export interface UpdateProgressPhotoRepoInput {
  logDate?: string;
  pose?: CheckinPhotoPose;
  notes?: string;
}

export interface ResolvedMediaKey {
  key: Buffer;
  customKeyConfigured: boolean;
}

interface RawProgressPhotoRow {
  id: string;
  log_date: string;
  pose: string;
  mime_type: string;
  size_bytes: number;
  storage_filename: string;
  notes: string;
  created_at: string;
}

/**
 * Converte uma linha SQLite de `progress_photos` no registro interno do repositório.
 */
function mapProgressPhotoRow(row: RawProgressPhotoRow): ProgressPhotoRecord {
  return {
    id: row.id,
    logDate: row.log_date,
    pose: row.pose as CheckinPhotoPose,
    mimeType: row.mime_type as CheckinImageMime,
    sizeBytes: Number(row.size_bytes),
    storageFilename: row.storage_filename,
    notes: row.notes,
    createdAt: row.created_at,
  };
}

/**
 * Projeta um registro interno de foto no DTO público com a URL autenticada de leitura.
 */
export function toPublicCheckinPhoto(record: ProgressPhotoRecord): CheckinPhoto {
  return {
    id: record.id,
    logDate: record.logDate,
    pose: record.pose,
    mimeType: record.mimeType,
    sizeBytes: record.sizeBytes,
    notes: record.notes,
    createdAt: record.createdAt,
    url: `/api/profile/checkins/photos/${record.id}`,
  };
}

export class CheckinsRepository {
  constructor(private readonly db: Db) {}

  /**
   * Resolve a chave AES-256 usada para criptografar as fotos de check-in em disco.
   * Prioriza `MEDIA_ENCRYPTION_KEY` do ambiente (mantendo a chave separada do SQLite);
   * quando não informada, gera e persiste uma chave aleatória em `app_meta` para que
   * a criptografia em repouso funcione automaticamente sem configuração manual.
   */
  getOrCreateMediaEncryptionKey(envKey?: string): ResolvedMediaKey {
    const trimmed = envKey?.trim();
    if (trimmed) {
      return {
        key: deriveMediaKey(trimmed),
        customKeyConfigured: true,
      };
    }

    const existing = this.db
      .prepare('SELECT value FROM app_meta WHERE key = ?')
      .get(MEDIA_KEY_META_KEY) as { value: string } | undefined;
    if (existing?.value) {
      return {
        key: deriveMediaKey(existing.value),
        customKeyConfigured: false,
      };
    }

    const generated = generateOpaqueToken(32);
    this.db
      .prepare('INSERT OR IGNORE INTO app_meta (key, value) VALUES (?, ?)')
      .run(MEDIA_KEY_META_KEY, generated);

    const stored = this.db
      .prepare('SELECT value FROM app_meta WHERE key = ?')
      .get(MEDIA_KEY_META_KEY) as { value: string } | undefined;

    return {
      key: deriveMediaKey(stored?.value ?? generated),
      customKeyConfigured: false,
    };
  }

  listPhotos(): ProgressPhotoRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM progress_photos ORDER BY log_date DESC, created_at ASC, id ASC')
      .all() as unknown as RawProgressPhotoRow[];
    return rows.map(mapProgressPhotoRow);
  }

  getPhotoById(id: string): ProgressPhotoRecord | null {
    const row = this.db.prepare('SELECT * FROM progress_photos WHERE id = ?').get(id) as
      | RawProgressPhotoRow
      | undefined;
    return row ? mapProgressPhotoRow(row) : null;
  }

  createPhoto(input: CreateProgressPhotoRepoInput): ProgressPhotoRecord {
    this.db
      .prepare(
        `INSERT INTO progress_photos
         (id, log_date, pose, mime_type, size_bytes, storage_filename, notes, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.logDate,
        input.pose,
        input.mimeType,
        input.sizeBytes,
        input.storageFilename,
        input.notes,
        input.createdAt
      );
    const created = this.getPhotoById(input.id);
    if (!created) throw new Error('Falha ao registrar foto de check-in.');
    return created;
  }

  updatePhoto(id: string, patch: UpdateProgressPhotoRepoInput): ProgressPhotoRecord | null {
    const existing = this.getPhotoById(id);
    if (!existing) return null;

    this.db
      .prepare(
        `UPDATE progress_photos
         SET log_date = ?, pose = ?, notes = ?
         WHERE id = ?`
      )
      .run(
        patch.logDate ?? existing.logDate,
        patch.pose ?? existing.pose,
        patch.notes !== undefined ? patch.notes : existing.notes,
        id
      );

    return this.getPhotoById(id);
  }

  deletePhoto(id: string): ProgressPhotoRecord | null {
    const existing = this.getPhotoById(id);
    if (!existing) return null;
    this.db.prepare('DELETE FROM progress_photos WHERE id = ?').run(id);
    return existing;
  }
}
