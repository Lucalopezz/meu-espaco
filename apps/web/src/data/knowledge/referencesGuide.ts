import type { KnowledgeArticle } from './types';

export const REFERENCES_GUIDE_ARTICLES: KnowledgeArticle[] = [
  {
    id: 'art-referencias-e-cursos',
    slug: 'referencias-criadores-e-cursos',
    title: 'Mapa de referências, criadores e cursos recomendados',
    subtitle:
      'Curadoria comentada de treinadores, cursos e pesquisadores que sustentam a filosofia de alta intensidade, execução limpa, volume controlado e nutrição baseada em evidências.',
    category: 'referencias',
    readingMinutes: 6,
    tags: ['Hypertrophy Academy', 'TrainedByJP', 'Criadores', 'Ciência'],
    featured: true,
    keyTakeaways: [
      'Aprender diretamente com quem combina base científica e prática de campo acelera anos de tentativa e erro.',
      'A Hypertrophy Academy (Samuel Meller e Rafael Baraúna) se destaca como um dos cursos mais completos em português para dominar treino, biomecânica, dieta e nutrient timing.',
      'Jordan Peters (TrainedByJP) é uma referência mundial em intensidade real, Top Set/Back-off e disciplina de logbook — basta aplicar seu volume com bom senso para o seu contexto.',
      'Cruzar a escola prática do fisiculturismo (Pacholok, Mr. Saizen, Garin, JP) com a literatura científica (Schoenfeld, Beardsley, Helms) evita modismos e dogmas.',
    ],
    blocks: [
      { type: 'heading', title: 'Cursos e plataformas recomendadas' },
      {
        type: 'callout',
        variant: 'tip',
        title: 'Destaque educacional: Hypertrophy Academy (Samuel Meller & Rafael Baraúna)',
        text: 'Se você busca uma formação estruturada, didática e 100% em português sobre hipertrofia, a Hypertrophy Academy é uma recomendação excelente. O curso conecta fisiologia, biomecânica, montagem de divisões, progressão de volume, dieta prática e nutrient timing sem achismo — vale muito a pena para quem quer autonomia total para montar e ajustar seus próprios protocolos.',
      },
      {
        type: 'example_cards',
        title: 'Principais referências práticas e educacionais',
        cards: [
          {
            badge: 'Treino + Nutrição (BR)',
            title: 'Samuel Meller & Rafael Baraúna — Hypertrophy Academy',
            subtitle: 'Ciência aplicada, dieta sustentável e biomecânica',
            bullets: [
              'Excelente equilíbrio entre literatura científica atual e aplicação real na sala de musculação.',
              'Conteúdo profundo sobre nutrient timing, aderência dietética, escolha de exercícios e controle inteligente de volume.',
              'Ótima fonte para entender o "porquê" de cada decisão sem cair em extremismos.',
            ],
          },
          {
            badge: 'Alta Intensidade (UK)',
            title: 'Jordan Peters — TrainedByJP',
            subtitle: 'Logbook rigoroso, Top Set + Back-off e alta frequência',
            bullets: [
              'Uma das maiores referências mundiais em treino de alta intensidade e baixo volume com frequência elevada.',
              'Ensinamentos de ouro sobre vencer o logbook, séries de aproximação, cadência controlada e deload.',
              'Nota de bom senso: algumas propostas de volume dele são bem extremas/minimalistas — aproveite a mentalidade de intensidade e ajuste as séries semanais à sua recuperação.',
            ],
          },
          {
            badge: 'Divisões & Volume (BR)',
            title: 'Arthur Garin — Team Garin',
            subtitle: 'Upper/Lower 4×, 0–1 RIR e planilhas objetivas',
            bullets: [
              'Referência prática em planilhas de alta frequência e baixo volume (1–2 séries válidas por exercício em 5–9 reps).',
              'Foco em exercícios estáveis, ordem inteligente (priorizando pontos fracos) e progressão limpa.',
            ],
          },
          {
            badge: 'Intensidade & Execução (BR)',
            title: 'Fabrício Pacholok & Mr. Saizen (Ricardo Rocha)',
            subtitle: 'Combate ao volume fofo e precisão mecânica',
            bullets: [
              'Pacholok: referência absoluta em intensidade real, controle de carga e execução consciente no fisiculturismo brasileiro.',
              'Mr. Saizen: foco cirúrgico em séries de trabalho efetivas (working sets / top sets) e economia de energia no aquecimento.',
            ],
          },
          {
            badge: 'Nutrição Aplicada (BR)',
            title: 'Gabriel Aiello',
            subtitle: 'Dieta prática, progressões e nutrient timing',
            bullets: [
              'Ótima referência prática na estruturação de dietas realistas, substituições inteligentes e distribuição de carboidratos ao redor do treino.',
              'Abordagem direta focada em constância semanal e resultados mensuráveis.',
            ],
          },
          {
            badge: 'Pesquisa Científica (Global)',
            title: 'Brad Schoenfeld, Chris Beardsley & Eric Helms',
            subtitle: 'Base acadêmica da hipertrofia moderna',
            bullets: [
              'Schoenfeld: principais meta-análises de volume, frequência e faixas de repetições.',
              'Beardsley: síntese biomecânica sobre tensão mecânica, recrutamento de fibras e repetições estimulantes.',
              'Helms: livros The Muscle and Strength Pyramid (Treino e Nutrição) com hierarquia clara de prioridades.',
            ],
          },
        ],
      },
      { type: 'heading', title: 'Como usar esta biblioteca junto com o Meu Espaço' },
      {
        type: 'list',
        ordered: true,
        items: [
          'Escolha uma divisão compatível com a sua semana na aba Treinos (ex.: Upper/Lower 4×) e configure suas metas de volume por músculo.',
          'Configure seu perfil corporal (Mifflin-St Jeor) e monte uma dieta realista com alimentos da Tabela TACO e opções equivalentes para garantir aderência.',
          'Registre seu peso em jejum regularmente e use a média móvel de 7 dias + o seu logbook de treino para tomar decisões calmas a cada 2 semanas.',
        ],
      },
    ],
    references: [
      {
        label: 'Samuel Meller — Hypertrophy Academy',
        author: 'Samuel Meller & Rafael Baraúna',
        url: 'https://samuelmeller.com',
        note: 'Plataforma completa de formação em treino, nutrição e hipertrofia baseada em evidências.',
      },
      {
        label: 'TrainedByJP — Portal e Fórum de Treinamento',
        author: 'Jordan Peters',
        url: 'https://www.trainedbyjp.com',
        note: 'Artigos, logs de treino e fórum técnico de alta intensidade.',
      },
      {
        label: 'Fabrício Pacholok — Conteúdo Técnico de Treino',
        author: 'Fabrício Pacholok',
        url: 'https://fabriciopacholok.com.br',
        note: 'Conteúdo prático sobre execução, intensidade e preparação física.',
      },
      {
        label: 'Team Garin & Saizen Squad',
        author: 'Arthur Garin / Ricardo Rocha (Mr. Saizen)',
        url: 'https://teamgarin.com',
        note: 'Planilhas e materiais práticos sobre baixo volume, alta frequência e séries válidas.',
      },
      {
        label: 'Strength & Conditioning Research',
        author: 'Chris Beardsley',
        url: 'https://www.patreon.com/SandCResearch',
        note: 'Revisões mensais ilustradas sobre mecânica da hipertrofia.',
      },
    ],
  },
];
