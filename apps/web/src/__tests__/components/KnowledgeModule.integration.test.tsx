import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { KnowledgeModule } from '../../components/knowledge/KnowledgeModule';
import { ProfileMenu } from '../../components/profile/ProfileMenu';
import { KNOWLEDGE_ARTICLES, KNOWLEDGE_ARTICLE_COUNT } from '../../data/knowledge';

describe('Integration (web) — Biblioteca & Teoria (KnowledgeModule)', () => {
  it('renders all 14 articles including system tour and check-ins tutorial, replaces Referências tab with Guias do App and searches without accents', async () => {
    const user = userEvent.setup();
    render(<KnowledgeModule />);

    expect(KNOWLEDGE_ARTICLES.length).toBe(14);
    expect(KNOWLEDGE_ARTICLE_COUNT).toBe(14);
    expect(screen.getByText(/Todos \(14\)/i)).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: /Referências/i })).not.toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Guias do App/i })).toBeInTheDocument();

    // Filter by Nutrição & Estratégias tab (3 articles: Cutting/Lean Bulk/Maingaining, Dieta/Cardápios, Nutrient Timing)
    await user.click(screen.getByRole('tab', { name: /Nutrição & Estratégias/i }));
    expect(
      screen.getByText(/Cutting, Lean Bulking e Maingaining/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Tensão mecânica, intensidade real/i)
    ).not.toBeInTheDocument();

    // Switch back to all and search for maingaining / sinergias
    await user.click(screen.getByRole('tab', { name: /Todos \(14\)/i }));
    const searchInput = screen.getByLabelText(/Buscar na biblioteca de teoria/i);
    await user.type(searchInput, 'maingaining');

    expect(
      screen.getByText(/Cutting, Lean Bulking e Maingaining/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Recuperação, fadiga do SNC/i)
    ).not.toBeInTheDocument();
  });

  it('opens an app tutorial with embedded screenshots and returns to the index', async () => {
    const user = userEvent.setup();
    const onSlugChange = vi.fn();

    render(<KnowledgeModule onSlugChange={onSlugChange} />);

    await user.click(screen.getByRole('tab', { name: /Guias do App/i }));
    await user.click(
      screen.getByRole('button', {
        name: /Tutorial prático: como calcular TDEE/i,
      })
    );

    expect(onSlugChange).toHaveBeenCalledWith('tutorial-tdee-peso-e-dieta-no-app');
    const screenshot = screen.getByAltText(/Tela de Perfil corporal e gasto energético/i);
    expect(screenshot).toHaveAttribute('src', '/guides/05-perfil-mifflin-st-jeor.png');

    await user.click(screen.getByRole('button', { name: /Voltar aos artigos/i }));
    expect(onSlugChange).toHaveBeenCalledWith(null);
    expect(screen.getByText(/Base de conhecimento em treino e nutrição/i)).toBeInTheDocument();
  });

  it('opens a technical article with SVG chart and curated references', async () => {
    const user = userEvent.setup();
    render(<KnowledgeModule />);

    await user.click(
      screen.getByRole('button', {
        name: /Tensão mecânica, intensidade real e repetições estimulantes/i,
      })
    );

    expect(screen.getByText(/Resumo em pontos-chave/i)).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /Recrutamento e estímulo hipertrófico/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Referências e leituras recomendadas/i)).toBeInTheDocument();
  });

  it('exposes Biblioteca & Teoria with 14 guias inside ProfileMenu', async () => {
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
    expect(screen.getByText(/14 guias/i)).toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: /Biblioteca & Teoria/i }));
    expect(onOpenKnowledge).toHaveBeenCalledTimes(1);
  });
});
