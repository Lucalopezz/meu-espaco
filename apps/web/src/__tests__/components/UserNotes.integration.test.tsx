import type { UserNote } from '@meu-espaco/shared';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { KnowledgeModule } from '../../components/knowledge/KnowledgeModule';

/**
 * Cria um mock em memória para `/api/notes` simulando criação, edição e exclusão de notas Markdown.
 */
function createNotesFetchMock(initialNotes: UserNote[] = []) {
  let store = [...initialNotes];
  let seq = 1;

  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input.toString();
    const method = (init?.method || 'GET').toUpperCase();

    const json = (body: unknown, status = 200) =>
      new Response(JSON.stringify(body), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });

    if (url.startsWith('/api/notes') && method === 'GET') {
      return json(store);
    }

    if (url.startsWith('/api/notes') && method === 'POST') {
      const body = JSON.parse(String(init?.body || '{}')) as {
        title: string;
        subtitle?: string;
        tags?: string[];
        contentMd?: string;
        pinned?: boolean;
      };
      const now = '2026-12-30T10:30:00.000Z';
      const created: UserNote = {
        id: `note_${seq++}`,
        slug: body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        title: body.title,
        subtitle: body.subtitle ?? '',
        tags: body.tags ?? [],
        contentMd: body.contentMd ?? '',
        pinned: Boolean(body.pinned),
        readingMinutes: 1,
        createdAt: now,
        updatedAt: now,
      };
      store = [created, ...store];
      return json(created, 201);
    }

    const idMatch = url.match(/\/api\/notes\/([^/?]+)/);
    const id = idMatch?.[1];
    if (id && method === 'PATCH') {
      const patch = JSON.parse(String(init?.body || '{}')) as Partial<UserNote>;
      store = store.map((n) => (n.id === id ? { ...n, ...patch, updatedAt: '2026-12-30T10:35:00.000Z' } : n));
      return json(store.find((n) => n.id === id));
    }

    if (id && method === 'DELETE') {
      store = store.filter((n) => n.id !== id);
      return json({ deleted: id });
    }

    return json({});
  });
}

describe('Integration (web) — Notas pessoais em Markdown na Biblioteca', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('permite abrir Editar notas, criar uma nota em Markdown com pré-visualização, ler e excluir', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', createNotesFetchMock());

    render(<KnowledgeModule />);

    // Botão secundário no topo direito abre o editor de notas
    await user.click(screen.getByRole('button', { name: /Editar notas/i }));
    expect(screen.getByText(/Minhas notas em Markdown/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Título da nota/i), 'Protocolo de Suplementação');
    await user.type(screen.getByLabelText(/Resumo curto/i), 'Horários de creatina e cafeína');
    await user.type(screen.getByLabelText(/Tags/i), 'suplementos, rotina');
    await user.type(
      screen.getByLabelText(/Conteúdo em Markdown/i),
      '## Diário\n\n- **Creatina**: 5g pós-treino\n- Cafeína apenas antes das 15h'
    );

    // Pré-visualização renderiza o Markdown com segurança
    await user.click(screen.getByRole('button', { name: /Pré-visualizar/i }));
    expect(screen.getByRole('heading', { name: /Diário/i })).toBeInTheDocument();
    expect(screen.getByText(/5g pós-treino/i)).toBeInTheDocument();

    // Salva a nota e abre na leitura editorial
    await user.click(screen.getByRole('button', { name: /Criar nota/i }));
    expect(await screen.findByText(/Nota criada com sucesso/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Voltar à Biblioteca/i }));

    // Aba Minhas notas aparece na Biblioteca
    const myNotesTab = await screen.findByRole('tab', { name: /Minhas notas/i });
    await user.click(myNotesTab);
    await user.click(screen.getByRole('button', { name: /Protocolo de Suplementação/i }));

    // Leitor editorial da nota pessoal + edição e exclusão
    expect(screen.getByRole('heading', { name: /Protocolo de Suplementação/i })).toBeInTheDocument();
    expect(screen.getByText(/5g pós-treino/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Editar nota/i }));
    await user.click(screen.getByRole('button', { name: /Excluir/i }));
    await user.click(screen.getByRole('button', { name: /Confirmar exclusão/i }));

    expect(await screen.findByText(/Nota excluída/i)).toBeInTheDocument();
  });
});
