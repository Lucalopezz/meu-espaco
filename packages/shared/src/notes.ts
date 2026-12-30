import { z } from 'zod';

const NoteTagSchema = z
  .string()
  .trim()
  .min(1, 'Tag vazia não é permitida.')
  .max(32, 'Cada tag pode ter no máximo 32 caracteres.');

export const CreateUserNoteInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Informe um título para a nota.')
    .max(140, 'O título pode ter no máximo 140 caracteres.'),
  subtitle: z
    .string()
    .trim()
    .max(280, 'O resumo pode ter no máximo 280 caracteres.')
    .optional()
    .default(''),
  tags: z
    .array(NoteTagSchema)
    .max(12, 'Use no máximo 12 tags por nota.')
    .optional()
    .default([]),
  contentMd: z
    .string()
    .max(100_000, 'O conteúdo em Markdown excede o limite de 100.000 caracteres.')
    .optional()
    .default(''),
  pinned: z.boolean().optional().default(false),
});

export const UpdateUserNoteInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Informe um título para a nota.')
    .max(140, 'O título pode ter no máximo 140 caracteres.')
    .optional(),
  subtitle: z
    .string()
    .trim()
    .max(280, 'O resumo pode ter no máximo 280 caracteres.')
    .optional(),
  tags: z
    .array(NoteTagSchema)
    .max(12, 'Use no máximo 12 tags por nota.')
    .optional(),
  contentMd: z
    .string()
    .max(100_000, 'O conteúdo em Markdown excede o limite de 100.000 caracteres.')
    .optional(),
  pinned: z.boolean().optional(),
});

export type CreateUserNoteInput = z.infer<typeof CreateUserNoteInputSchema>;
export type UpdateUserNoteInput = z.infer<typeof UpdateUserNoteInputSchema>;

export interface UserNote {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  tags: string[];
  contentMd: string;
  pinned: boolean;
  readingMinutes: number;
  createdAt: string;
  updatedAt: string;
}
