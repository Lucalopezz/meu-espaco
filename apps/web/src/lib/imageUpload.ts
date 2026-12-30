import type { CheckinImageMime } from '@meu-espaco/shared';

export interface PreparedCheckinImage {
  mimeType: CheckinImageMime;
  imageBase64: string;
  sizeBytes: number;
}

const MAX_DIMENSION_PX = 1600;
const JPEG_QUALITY = 0.86;

/**
 * Converte um `Blob` ou `File` para string base64 pura (sem prefixo `data:...;base64,`).
 */
function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const idx = result.indexOf(',');
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Falha ao ler arquivo de imagem.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Re-codifica a foto selecionada via `<canvas>` (limitando a 1600px e qualidade 86%)
 * para reduzir o tamanho e remover automaticamente metadados EXIF/GPS antes do envio
 * criptografado ao servidor. Faz fallback seguro para leitura direta quando o ambiente
 * (ex.: jsdom em testes) não oferece suporte completo a `canvas.toBlob`.
 */
export async function prepareCheckinImageForUpload(file: File): Promise<PreparedCheckinImage> {
  const allowedMimes: CheckinImageMime[] = ['image/jpeg', 'image/png', 'image/webp'];
  const fallbackMime: CheckinImageMime = allowedMimes.includes(file.type as CheckinImageMime)
    ? (file.type as CheckinImageMime)
    : 'image/jpeg';

  if (typeof window === 'undefined' || typeof createImageBitmap !== 'function') {
    const base64 = await blobToBase64(file);
    return { mimeType: fallbackMime, imageBase64: base64, sizeBytes: file.size };
  }

  try {
    const bitmap = await createImageBitmap(file);
    try {
      const maxSide = Math.max(bitmap.width, bitmap.height);
      const scale = maxSide > MAX_DIMENSION_PX ? MAX_DIMENSION_PX / maxSide : 1;
      const targetWidth = Math.max(1, Math.round(bitmap.width * scale));
      const targetHeight = Math.max(1, Math.round(bitmap.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas indisponível');

      ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((out) => resolve(out), 'image/jpeg', JPEG_QUALITY)
      );
      if (!blob) throw new Error('Falha ao comprimir imagem');

      const base64 = await blobToBase64(blob);
      return {
        mimeType: 'image/jpeg',
        imageBase64: base64,
        sizeBytes: blob.size,
      };
    } finally {
      bitmap.close?.();
    }
  } catch {
    const base64 = await blobToBase64(file);
    return { mimeType: fallbackMime, imageBase64: base64, sizeBytes: file.size };
  }
}

/**
 * Formata uma data ISO `YYYY-MM-DD` em formato brasileiro legível (ex.: `30/12/2026`).
 */
export function formatCheckinDateBr(logDate: string): string {
  const [y, m, d] = logDate.split('-');
  if (!y || !m || !d) return logDate;
  return `${d}/${m}/${y}`;
}

/**
 * Calcula a diferença em dias inteiros entre duas datas `YYYY-MM-DD` (`toDate - fromDate`).
 */
export function diffCheckinDays(fromDate: string, toDate: string): number {
  const fromMs = Date.parse(`${fromDate}T12:00:00Z`);
  const toMs = Date.parse(`${toDate}T12:00:00Z`);
  if (Number.isNaN(fromMs) || Number.isNaN(toMs)) return 0;
  return Math.round((toMs - fromMs) / 86_400_000);
}

/**
 * Retorna a data local de hoje no formato `YYYY-MM-DD` para pré-preenchimento do formulário.
 */
export function todayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Formata tamanho em bytes para KB/MB legível.
 */
export function formatBytesCompact(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}
