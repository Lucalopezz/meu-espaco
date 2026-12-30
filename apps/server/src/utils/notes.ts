/**
 * Converte um título em um slug amigável em minúsculas, sem acentos e separado por hífens.
 */
export function slugifyNoteTitle(title: string): string {
  const normalized = title
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return normalized || 'nota';
}

/**
 * Estima o tempo de leitura em minutos de um conteúdo em Markdown (mínimo de 1 minuto).
 */
export function estimateMarkdownReadingMinutes(contentMd: string): number {
  const plain = contentMd
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[`*_#>\-[\]()]/g, ' ')
    .trim();
  if (!plain) return 1;
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/**
 * Normaliza e remove duplicatas (insensíveis a maiúsculas/minúsculas) da lista de tags de uma nota.
 */
export function normalizeNoteTags(tags: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of tags) {
    const clean = raw.trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
    if (result.length >= 12) break;
  }
  return result;
}
