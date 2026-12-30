import { z } from 'zod';

export const CheckinPhotoPoseSchema = z.enum(['front', 'back', 'side', 'other']);
export type CheckinPhotoPose = z.infer<typeof CheckinPhotoPoseSchema>;

export const CHECKIN_POSE_LABELS: Record<CheckinPhotoPose, string> = {
  front: 'Frente',
  back: 'Costas',
  side: 'Lateral',
  other: 'Outro',
};

export const CheckinImageMimeSchema = z.enum(['image/jpeg', 'image/png', 'image/webp']);
export type CheckinImageMime = z.infer<typeof CheckinImageMimeSchema>;

const IsoDateSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Informe a data no formato AAAA-MM-DD.');

export const UploadCheckinPhotoInputSchema = z.object({
  logDate: IsoDateSchema,
  pose: CheckinPhotoPoseSchema.default('front'),
  mimeType: CheckinImageMimeSchema,
  imageBase64: z
    .string()
    .min(16, 'Imagem inválida ou vazia.')
    .max(15_000_000, 'Imagem muito grande (limite de 10 MB).'),
  notes: z
    .string()
    .trim()
    .max(400, 'Observação muito longa (máximo de 400 caracteres).')
    .optional()
    .default(''),
});

export const UpdateCheckinPhotoInputSchema = z.object({
  logDate: IsoDateSchema.optional(),
  pose: CheckinPhotoPoseSchema.optional(),
  notes: z
    .string()
    .trim()
    .max(400, 'Observação muito longa (máximo de 400 caracteres).')
    .optional(),
});

export type UploadCheckinPhotoInput = z.infer<typeof UploadCheckinPhotoInputSchema>;
export type UpdateCheckinPhotoInput = z.infer<typeof UpdateCheckinPhotoInputSchema>;

export interface CheckinPhoto {
  id: string;
  logDate: string;
  pose: CheckinPhotoPose;
  mimeType: CheckinImageMime;
  sizeBytes: number;
  notes: string;
  createdAt: string;
  url: string;
}

export interface BodyCheckinDay {
  logDate: string;
  photos: CheckinPhoto[];
  weightKg: number | null;
  weightLogId: string | null;
  weightFasting: boolean | null;
  weightNotes: string;
  movingAvg7dKg: number | null;
}

export interface BodyCheckinsResponse {
  checkins: BodyCheckinDay[];
  totalPhotos: number;
  totalDays: number;
  encryptedAtRest: true;
  customKeyConfigured: boolean;
  backupIncludeMedia: boolean;
}
