import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { KnowledgeModule } from '../../components/knowledge/KnowledgeModule';
import { ProfileMenu } from '../../components/profile/ProfileMenu';
import { KNOWLEDGE_ARTICLES } from '../../data/knowledge';

describe('Integration (web) — Biblioteca & Teoria (KnowledgeModule)', () => {
  it('renders all 10 articles, filters by category and searches without accents', async () => {
    const user = userEvent.setup();
    render(<KnowledgeModule />);

    expect(KNOWLEDGE_ARTICLES.length).toBe(10);
    expect(screen.getByText(/Todos \(10\)/i)).toBeInTheDocument();

    // Filter by Nutrição & Timing tab
    await user.click(screen.getByRole('tab', { name: /Nutrição & Timing/i }));
    expect(
      screen.getByText(/Nutrient Timing na prática: pré, intra, pós-treino/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Tensão mecânica, intensidade real/i)
    ).not.toBeInTheDocument();

    // Switch back to all and test accent-insensitive search
    await user.click(screen.getByRole('tab', { name: /Todos \(10\)/i }));
    const searchInput = screen.getByLabelText(/Buscar na biblioteca de teoria/i);
    await user.type(searchInput, 'hypertrophy academy');

    expect(
      screen.getByText(/Mapa de referências, criadores e cursos recomendados/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Recuperação, sono, cardio inteligente/i)
    ).not.toBeInTheDocument();
  });

  it('opens an article with SVG chart and references, then returns to the article list', async () => {
    const user = userEvent.setup();
    const onSlugChange = vi.fn();

    render(<KnowledgeModule onSlugChange={onSlugChange} />);

    await user.click(
      screen.getByRole('button', {
        name: /Tensão mecânica, intensidade real e repetições estimulantes/i,
      })
    );

    expect(onSlugChange).toHaveBeenCalledWith('tensao-mecanica-e-intensidade');
    expect(screen.getByText(/Resumo em pontos-chave/i)).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /Recrutamento e estímulo hipertrófico/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Referências e leituras recomendadas/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Voltar aos artigos/i }));
    expect(onSlugChange).toHaveBeenCalledWith(null);
    expect(screen.getByText(/Base de conhecimento em treino e nutrição/i)).toBeInTheDocument();
  });

  it('exposes Biblioteca & Teoria inside ProfileMenu and triggers navigation callback', async () => {
    const user = userEvent.setup();
    const onOpenKnowledge = vi.fn();

    render(
      <ProfileMenu
        onOpenWeight={vi.fn()}
        onOpenEnergyProfile={vi.fn()}
        onOpenKnowledge={onOpenKnowledge}
      />
    );

    await user.click(screen.getByRole('button', { name: /Menu do perfil/i }));
    const item = screen.getByRole('menuitem', { name: /Biblioteca & Teoria/i });
    expect(item).toBeInTheDocument();

    await user.click(item);
    expect(onOpenKnowledge).toHaveBeenCalledTimes(1);
  });
});
