import type { UserNote } from '@meu-espaco/shared';

export const USER_NOTE_SLUG_PREFIX = 'nota/';

export interface MarkdownSnippetResult {
  nextValue: string;
  nextCursorStart: number;
  nextCursorEnd: number;
}

/**
 * Normaliza texto para busca insensível a acentos e maiúsculas/minúsculas.
 */
function normalizeNoteSearch(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

/**
 * Filtra notas pessoais pelo termo de busca livre em título, resumo, tags e conteúdo Markdown.
 */
export function filterUserNotes(notes: UserNote[], query: string): UserNote[] {
  const q = normalizeNoteSearch(query);
  if (!q) return notes;
  return notes.filter((note) => {
    const haystack = normalizeNoteSearch(
      [note.title, note.subtitle, ...note.tags, note.contentMd].join(' ')
    );
    return haystack.includes(q);
  });
}

/**
 * Converte uma string de tags separadas por vírgula em lista limpa e sem duplicatas.
 */
export function parseTagsCsv(raw: string): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const part of raw.split(',')) {
    const clean = part.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean.slice(0, 32));
    if (result.length >= 12) break;
  }
  return result;
}

/**
 * Formata uma data ISO de atualização de nota em formato curto brasileiro (ex.: `30/12/2026`).
 */
export function formatNoteDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Insere um trecho de formatação Markdown envolvendo a seleção atual do textarea
 * (ou inserindo um texto de exemplo quando não há seleção).
 */
export function insertMarkdownSnippet(
  text: string,
  selectionStart: number,
  selectionEnd: number,
  prefix: string,
  suffix = '',
  placeholder = 'texto'
): MarkdownSnippetResult {
  const start = Math.max(0, Math.min(selectionStart, text.length));
  const end = Math.max(start, Math.min(selectionEnd, text.length));
  const selected = text.slice(start, end) || placeholder;
  const before = text.slice(0, start);
  const after = text.slice(end);
  const inserted = `${prefix}${selected}${suffix}`;
  return {
    nextValue: `${before}${inserted}${after}`,
    nextCursorStart: start + prefix.length,
    nextCursorEnd: start + prefix.length + selected.length,
  };
}
