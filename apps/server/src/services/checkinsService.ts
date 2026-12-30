import fs from 'node:fs';
import path from 'node:path';
import type {
  BodyCheckinsResponse,
  CheckinImageMime,
  CheckinPhoto,
  UpdateCheckinPhotoInput,
  UploadCheckinPhotoInput,
  WeightLog,
} from '@meu-espaco/shared';
import { badRequest, notFound } from '../http/errors.js';
import { makeId } from '../http/utils.js';
import {
  toPublicCheckinPhoto,
  type CheckinsRepository,
  type ProgressPhotoRecord,
} from '../repositories/checkinsRepo.js';
import { buildBodyCheckinDays } from '../utils/checkins.js';
import {
  MAX_CHECKIN_IMAGE_BYTES,
  decodeBase64Image,
  decryptMediaBuffer,
  detectImageMimeFromMagicBytes,
  encryptMediaBuffer,
} from '../utils/mediaCrypto.js';

export interface WeightLogsReader {
  listWeightLogs(): WeightLog[];
}

export interface CheckinsServiceOptions {
  mediaDir: string;
  mediaEncryptionKey?: string;
  backupIncludeMedia: boolean;
}

export interface DecryptedPhotoResult {
  photo: CheckinPhoto;
  mimeType: CheckinImageMime;
  buffer: Buffer;
}

export class CheckinsService {
  private readonly encryptionKey: Buffer;
  private readonly customKeyConfigured: boolean;

  constructor(
    private readonly repo: CheckinsRepository,
    private readonly weightsReader: WeightLogsReader,
    private readonly options: CheckinsServiceOptions
  ) {
    const resolved = this.repo.getOrCreateMediaEncryptionKey(options.mediaEncryptionKey);
    this.encryptionKey = resolved.key;
    this.customKeyConfigured = resolved.customKeyConfigured;
  }

  /**
   * Lista os check-ins físicos agrupados por dia, vinculando automaticamente
   * o peso registrado e a média móvel de 7 dias correspondentes à data de cada foto.
   */
  listCheckins(): BodyCheckinsResponse {
    const photos = this.repo.listPhotos().map(toPublicCheckinPhoto);
    const weightLogs = this.weightsReader.listWeightLogs();
    const checkins = buildBodyCheckinDays(photos, weightLogs);

    return {
      checkins,
      totalPhotos: photos.length,
      totalDays: checkins.length,
      encryptedAtRest: true,
      customKeyConfigured: this.customKeyConfigured,
      backupIncludeMedia: this.options.backupIncludeMedia,
    };
  }

  /**
   * Valida a imagem recebida via magic bytes, criptografa com AES-256-GCM, grava
   * no diretório isolado (`MEDIA_DIR`) com permissão restrita `0600` e persiste os metadados.
   */
  uploadPhoto(input: UploadCheckinPhotoInput): CheckinPhoto {
    let rawBuffer: Buffer;
    try {
      rawBuffer = decodeBase64Image(input.imageBase64);
    } catch (err) {
      throw badRequest(err instanceof Error ? err.message : 'Imagem base64 inválida.');
    }

    if (rawBuffer.length === 0) {
      throw badRequest('A imagem enviada está vazia.');
    }
    if (rawBuffer.length > MAX_CHECKIN_IMAGE_BYTES) {
      throw badRequest('Imagem muito grande (limite máximo de 10 MB).');
    }

    const detectedMime = detectImageMimeFromMagicBytes(rawBuffer);
    if (!detectedMime) {
      throw badRequest('Formato de imagem inválido. Envie apenas arquivos JPEG, PNG ou WebP.');
    }

    const id = makeId('chk');
    const storageFilename = `${id}.enc`;
    const targetPath = this.resolveSafeStoragePath(storageFilename);
    const encryptedBuffer = encryptMediaBuffer(rawBuffer, this.encryptionKey);

    fs.mkdirSync(this.options.mediaDir, { recursive: true, mode: 0o700 });
    fs.writeFileSync(targetPath, encryptedBuffer, { mode: 0o600 });

    try {
      const created = this.repo.createPhoto({
        id,
        logDate: input.logDate,
        pose: input.pose,
        mimeType: detectedMime,
        sizeBytes: rawBuffer.length,
        storageFilename,
        notes: (input.notes ?? '').trim(),
        createdAt: new Date().toISOString(),
      });
      return toPublicCheckinPhoto(created);
    } catch (err) {
      this.safeUnlink(targetPath);
      throw err;
    }
  }

  /**
   * Lê o arquivo `.enc` do disco e descriptografa a imagem em memória para envio
   * exclusivo em resposta autenticada (`Cache-Control: private, no-store`).
   */
  getDecryptedPhoto(id: string): DecryptedPhotoResult {
    const record = this.repo.getPhotoById(id);
    if (!record) throw notFound('Foto de check-in não encontrada.');

    const filePath = this.resolveSafeStoragePath(record.storageFilename);
    if (!fs.existsSync(filePath)) {
      throw notFound('Arquivo criptografado da foto não encontrado no disco.');
    }

    const encrypted = fs.readFileSync(filePath);
    let plain: Buffer;
    try {
      plain = decryptMediaBuffer(encrypted, this.encryptionKey);
    } catch {
      throw new Error(
        'Não foi possível descriptografar a foto. Verifique se a variável MEDIA_ENCRYPTION_KEY corresponde à chave usada no salvamento.'
      );
    }

    return {
      photo: toPublicCheckinPhoto(record),
      mimeType: record.mimeType,
      buffer: plain,
    };
  }

  updatePhoto(id: string, input: UpdateCheckinPhotoInput): CheckinPhoto {
    const updated = this.repo.updatePhoto(id, {
      logDate: input.logDate,
      pose: input.pose,
      notes: input.notes !== undefined ? input.notes.trim() : undefined,
    });
    if (!updated) throw notFound('Foto de check-in não encontrada.');
    return toPublicCheckinPhoto(updated);
  }

  /**
   * Remove os metadados do SQLite e apaga o arquivo `.enc` correspondente do disco.
   */
  deletePhoto(id: string): { deleted: string } {
    const removed: ProgressPhotoRecord | null = this.repo.deletePhoto(id);
    if (!removed) throw notFound('Foto de check-in não encontrada.');
    const filePath = this.resolveSafeStoragePath(removed.storageFilename);
    this.safeUnlink(filePath);
    return { deleted: id };
  }

  /**
   * Resolve o caminho final de armazenamento dentro de `mediaDir` com proteção
   * explícita contra path traversal.
   */
  private resolveSafeStoragePath(filename: string): string {
    const baseName = path.basename(filename);
    const rootDir = path.resolve(this.options.mediaDir);
    const resolved = path.resolve(rootDir, baseName);
    if (!resolved.startsWith(rootDir + path.sep) && resolved !== rootDir) {
      throw badRequest('Nome de arquivo de mídia inválido.');
    }
    return resolved;
  }

  /**
   * Remove silenciosamente um arquivo do disco caso exista.
   */
  private safeUnlink(filePath: string): void {
    try {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } catch {
      // Ignora erro de remoção tardia
    }
  }
}
